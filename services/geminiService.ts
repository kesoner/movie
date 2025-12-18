import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIReviewRequest, AIReviewResponse, RAGRecommendationRequest, RAGRecommendationResponse, Movie } from '../types';
import { MOCK_MOVIES } from '../constants';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Simulates the POST /ai/review endpoint using Gemini
 */
export const generateMovieReview = async (
  movie: Movie, 
  params: AIReviewRequest
): Promise<AIReviewResponse> => {
  try {
    const prompt = `
      You are a professional film critic engine. 
      Analyze the movie "${movie.title}" (${movie.year}) directed by ${movie.director}.
      Genre: ${movie.genre.join(', ')}.
      Description: ${movie.description}.
      
      User Preferences:
      - Focus on: ${params.focus}
      - Tone: ${params.tone}
      - Length: ${params.length}
      
      Generate a structured JSON review in Traditional Chinese (繁體中文).
    `;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: "A concise review summary based on the requested tone in Traditional Chinese." },
        pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 3 strong points in Traditional Chinese." },
        cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 2-3 weak points in Traditional Chinese." },
        score: {
          type: Type.OBJECT,
          properties: {
            story: { type: Type.NUMBER, description: "Score out of 10" },
            visuals: { type: Type.NUMBER, description: "Score out of 10" },
            acting: { type: Type.NUMBER, description: "Score out of 10" },
            overall: { type: Type.NUMBER, description: "Score out of 10" },
          },
          required: ["story", "visuals", "acting", "overall"]
        },
        personalizedComment: { type: Type.STRING, description: "A specific comment addressing the user based on the 'focus' parameter selected in Traditional Chinese." }
      },
      required: ["summary", "pros", "cons", "score", "personalizedComment"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.7,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIReviewResponse;

  } catch (error) {
    console.error("AI Review Generation Failed:", error);
    // Fallback mock response if API key is missing or error occurs
    return {
      summary: "AI 服務暫時無法使用，但這絕對是一部值得觀看的傑作。",
      pros: ["出色的導演", "引人入勝的故事"],
      cons: ["節奏可能對某些觀眾來說較慢"],
      score: { story: 8, visuals: 9, acting: 8, overall: 8.5 },
      personalizedComment: "基於您對 " + params.focus + " 的興趣，您會注意到其他人錯過的細節。"
    };
  }
};

/**
 * Simulates the POST /recommendations/rag endpoint.
 * In a real backend, this would vector search a Pinecone/Milvus DB.
 * Here, we pass the "Database" (MOCK_MOVIES) to Gemini's context window 
 * and ask it to perform the retrieval and ranking (Small Scale RAG).
 */
export const generateRAGRecommendations = async (
  currentMovie: Movie,
  request: RAGRecommendationRequest,
  allMovies: Movie[]
): Promise<RAGRecommendationResponse> => {
  try {
    // Filter out current movie
    const candidates = allMovies.filter(m => m.id !== currentMovie.id);

    const prompt = `
      Perform a Content-Based Recommendation (RAG simulation).
      
      Target Context (Current User Watch):
      Title: ${currentMovie.title}
      Genre: ${currentMovie.genre.join(', ')}
      Desc: ${currentMovie.description}
      
      Available Database Candidates:
      ${JSON.stringify(candidates.map(c => ({ id: c.id, title: c.title, genre: c.genre, desc: c.description })))}
      
      Task:
      Select top ${request.limit || 3} movies from the candidates that are most relevant to the Target Context.
      Provide a specific reason linking the target movie to the recommendation in Traditional Chinese (繁體中文).
    `;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        recommendations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              movieId: { type: Type.STRING, description: "The ID of the recommended movie" },
              reason: { type: Type.STRING, description: "Why this was recommended based on the current movie (In Traditional Chinese)." },
              similarityScore: { type: Type.NUMBER, description: "0-100 relevance score" }
            },
            required: ["movieId", "reason", "similarityScore"]
          }
        },
        contextUsed: { type: Type.STRING }
      },
      required: ["recommendations"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.3 // Lower temp for more deterministic retrieval
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    // Map back to full movie objects
    const recommendedMovies = (result.recommendations || []).map((rec: any) => {
      const movieObj = allMovies.find(m => m.id === rec.movieId);
      if (!movieObj) return null;
      return {
        movie: movieObj,
        reason: rec.reason,
        similarityScore: rec.similarityScore
      };
    }).filter(Boolean);

    return {
      recommendations: recommendedMovies,
      contextUsed: "Semantic analysis of plot and genre vectors."
    };

  } catch (error) {
    console.error("RAG Recommendation Failed:", error);
    return {
      recommendations: [],
      contextUsed: "AI 處理錯誤，使用備用推薦。"
    };
  }
};