import torch
import torch.nn as nn
import torch.nn.functional as F

class AutoEncoder(nn.Module):
    def __init__(self, num_items, k=500, dropout_p=0.5):
        """
        Base AutoEncoder for Collaborative Filtering
        REF: https://github.com/YJiangcm/Movielens1M-movie-recommendation-system
        
        Args:
            num_items (int): Number of items (movies) in the dataset. Input/Output layer size.
            k (int): Size of the hidden layer (latent space).
            dropout_p (float): Dropout probability.
        """
        super(AutoEncoder, self).__init__()
        # Encoder
        self.encoder = nn.Sequential(
            nn.Linear(num_items, k),
            nn.Tanh(), # Or Sigmoid/ReLU
            nn.Dropout(dropout_p)
        )
        
        # Decoder
        self.decoder = nn.Linear(k, num_items)
        
    def forward(self, x):
        # x is user rating vector [batch_size, num_items]
        latent = self.encoder(x)
        reconstruction = self.decoder(latent)
        return reconstruction
