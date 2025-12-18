import torch
import torch.nn as nn
import torch.optim as optim
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import numpy as np
import pandas as pd
from sqlalchemy import create_engine
from model import AutoEncoder
import os
import logging

# --- Logging Setup ---
logging.basicConfig(
    filename='app.log', 
    level=logging.INFO, 
    format='%(asctime)s %(levelname)s:%(message)s'
)

# --- Configuration ---
DB_URL = os.getenv("DATABASE_URL", "postgresql://admin:password123@127.0.0.1:5432/movielens_db?sslmode=disable")
HIDDEN_DIM = 20
EPOCHS = 50 # Small number for demo rapid startup
LR = 0.01

# --- App Setup ---
app = FastAPI(title="Baodao Cinema AI Service", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Global State ---
model = None
id_map = {} # movie_id -> index
reverse_map = {} # index -> movie_id
num_items = 0

# --- Database Connection ---
engine = create_engine(DB_URL)

def load_data_and_train():
    global model, id_map, reverse_map, num_items
    
    print("Loading data from database...")
    try:
        # 1. Load Movies to build ID map
        movies_df = pd.read_sql("SELECT movie_id FROM movies", engine)
        unique_movies = movies_df['movie_id'].unique()
        num_items = len(unique_movies)
        
        # Build maps
        id_map = {mid: i for i, mid in enumerate(unique_movies)}
        reverse_map = {i: mid for i, mid in enumerate(unique_movies)}
        
        print(f"Found {num_items} movies.")
        
        if num_items == 0:
            print("No movies found in DB. Waiting for seed data...")
            return

        # 2. Load Ratings for training
        ratings_df = pd.read_sql("SELECT user_id, movie_id, rating FROM ratings", engine)
        
        # 3. Prepare Training Data
        # Initialize Model
        model = AutoEncoder(num_items=num_items, k=HIDDEN_DIM)
        optimizer = optim.Adam(model.parameters(), lr=LR)
        criterion = nn.MSELoss()
        
        if len(ratings_df) > 0:
            print(f"Training on {len(ratings_df)} ratings...")
            
            # Create User-Item Matrix
            # Simplify: Group by user and create sparse vectors
            user_groups = ratings_df.groupby('user_id')
            
            model.train()
            for epoch in range(EPOCHS):
                total_loss = 0
                for user_id, group in user_groups:
                    # Create vector
                    vector = torch.zeros(num_items)
                    for _, row in group.iterrows():
                        if row['movie_id'] in id_map:
                            idx = id_map[row['movie_id']]
                            vector[idx] = row['rating'] / 5.0 # Normalize 0-1
                    
                    # Forward
                    output = model(vector)
                    
                    # Loss (only on rated items? OR reconstruction of input? 
                    # Standard AE reconstructs input. 
                    # For Recommender, we often mask loss, but simple MSE on full vector works for MVP)
                    loss = criterion(output, vector)
                    
                    optimizer.zero_grad()
                    loss.backward()
                    optimizer.step()
                    
                    total_loss += loss.item()
                    
                if (epoch+1) % 10 == 0:
                    print(f"Epoch {epoch+1}/{EPOCHS}, Loss: {total_loss:.4f}")
            
            model.eval()
            print("Training completed.")
        else:
            print("No ratings found. Model initialized with random weights.")
            model.eval()
            
    except Exception as e:
        logging.error(f"Error during startup training: {e}")
        print(f"Error during startup training: {e}")

# --- Startup Event ---
@app.on_event("startup")
async def startup_event():
    load_data_and_train()

# --- Data Models ---
class Rating(BaseModel):
    movie_id: str
    score: float

class RecommendationRequest(BaseModel):
    user_id: str
    ratings: List[Rating] # Current context / cold start ratings
    n: Optional[int] = 4

class RecommendationResponse(BaseModel):
    movie_ids: List[str]
    scores: List[float]

@app.post("/recommend", response_model=RecommendationResponse)
async def get_recommendations(request: RecommendationRequest):
    global model
    
    if model is None:
         # Attempt retrieval if model wasn't ready (e.g. DB was down on startup)
         load_data_and_train()
         if model is None:
            raise HTTPException(status_code=503, detail="Model not initialized")

    try:
        # 1. Construct User Vector from Request (Hybrid: DB capability + Real-time context)
        # Note: In a full system, we might merge this with historical DB ratings for this 'user_id'
        user_vector = torch.zeros(num_items)
        watched_indices = []
        
        for r in request.ratings:
            if r.movie_id in id_map:
                idx = id_map[r.movie_id]
                user_vector[idx] = r.score / 5.0 
                watched_indices.append(idx)
        
        # 2. Inference
        with torch.no_grad():
            output = model(user_vector)
            scores = output.numpy()
            
        # 3. Post-processing
        # Filter watched
        for idx in watched_indices:
            scores[idx] = -1.0
            
        # Rank
        top_indices = np.argsort(scores)[::-1][:request.n]
        
        recommended_ids = []
        recommended_scores = []
        
        for idx in top_indices:
            if idx in reverse_map:
                recommended_ids.append(reverse_map[idx])
                recommended_scores.append(float(scores[idx]))
                
        return {
            "movie_ids": recommended_ids,
            "scores": recommended_scores
        }

    except Exception as e:
        print(f"Error during inference: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
