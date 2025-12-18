import { MOCK_MOVIES, CURRENT_USER } from '../constants';
import { Movie, AIReviewRequest, AIReviewResponse, RAGRecommendationRequest, RAGRecommendationResponse } from '../types';
import { generateMovieReview, generateRAGRecommendations } from './geminiService';

// Simulate API Latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // GET /movies
  getMovies: async (): Promise<Movie[]> => {
    // await delay(500);
    // return MOCK_MOVIES;
    const res = await fetch('http://localhost:3001/api/movies');
    if (!res.ok) throw new Error('Failed to fetch movies');
    return res.json();
  },

  // GET /movies/search - 搜尋電影
  searchMovies: async (query: string, limit: number = 20): Promise<Movie[]> => {
    if (!query.trim()) return [];
    const res = await fetch(`http://localhost:3001/api/movies/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    if (!res.ok) return [];
    return res.json();
  },

  // GET /movies/{id}
  getMovieById: async (id: string): Promise<Movie | undefined> => {
    try {
      const res = await fetch(`http://localhost:3001/api/movies/${id}`);
      if (!res.ok) return undefined;
      return res.json();
    } catch (err) {
      console.error('Failed to fetch movie by id:', err);
      // Fallback to MOCK
      return MOCK_MOVIES.find(m => m.id === id);
    }
  },

  // POST /ai/review
  getAIReview: async (request: AIReviewRequest): Promise<AIReviewResponse> => {
    // In a real app, this goes to NestJS/FastAPI which calls LLM
    // Here we call the client-side helper directly
    const movie = MOCK_MOVIES.find(m => m.id === request.movie_id);
    if (!movie) throw new Error("Movie not found");

    return generateMovieReview(movie, request);
  },

  // POST /recommendations/rag
  getRAGRecommendations: async (request: RAGRecommendationRequest): Promise<RAGRecommendationResponse> => {
    try {
      const response = await fetch('http://localhost:3001/api/rag/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      if (!response.ok) throw new Error('Backend RecSys unavailable');
      return await response.json();
    } catch (e) {
      console.warn('RAG Service failed:', e);
      return { recommendations: [], contextUsed: "Service Unavailable" };
    }
  },

  // GET /recommend (Real AI Service)
  getRecommendedMovies: async (userId: string): Promise<Movie[]> => {
    try {
      // Prepare mock history for the new user (Cold start problem solution)
      // In a real app, this comes from the database
      const coldStartRatings = [
        { movie_id: "m-001", score: 5.0 }, // Likes Sci-Fi
        { movie_id: "m-005", score: 4.0 }  // Likes Sci-Fi
      ];

      const response = await fetch('http://localhost:8000/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          ratings: coldStartRatings,
          n: 4
        })
      });

      if (!response.ok) {
        throw new Error('AI Service unavailable');
      }

      const data = await response.json();
      // Map returned IDs back to full movie objects
      const recommendedMovies = data.movie_ids
        .map((id: string) => MOCK_MOVIES.find(m => m.id === id))
        .filter((m: Movie | undefined): m is Movie => m !== undefined);

      return recommendedMovies;

    } catch (error) {
      console.warn('AI Service failed, falling back to local heuristic:', error);
      //   // Fallback: simple randomization
      //   await delay(500);
      //   return [...MOCK_MOVIES].sort(() => 0.5 - Math.random()).slice(0, 4);
      const res = await fetch('http://localhost:3001/api/recommendations');
      if (!res.ok) return [];
      return res.json();
    }
  },

  // User Login
  loginUser: async (data: { email: string, password?: string }) => {
    const res = await fetch('http://localhost:3001/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      try {
        const err = await res.json();
        throw new Error(err.error || 'Login failed');
      } catch {
        throw new Error(`登入失敗 (${res.status})`);
      }
    }
    return res.json();
  },

  // User Registration
  registerUser: async (data: { username: string, email: string, password?: string, preferences: string[] }) => {
    const res = await fetch('http://localhost:3001/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      try {
        const err = await res.json();
        throw new Error(err.error || 'Registration failed');
      } catch {
        throw new Error(`註冊失敗 (${res.status})`);
      }
    }
    return res.json();
  },

  // User Tracking
  trackAction: async (actionType: string, target: string, duration?: number, meta?: any) => {
    // Get user ID dynamically from localStorage
    let userId: number | null = null;
    try {
      const stored = localStorage.getItem('currentUser');
      if (stored) {
        const user = JSON.parse(stored);
        if (user.id && user.id !== 0) {
          userId = user.id;
        }
      }
    } catch (e) { /* ignore */ }

    // Fire and forget
    fetch('http://localhost:3001/api/tracking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        action_type: actionType,
        target,
        duration,
        meta
      })
    }).catch(console.warn);
  },

  // User History
  getUserHistory: async (userId: string | number) => {
    if (!userId || userId === 0) return [];
    const res = await fetch(`http://localhost:3001/api/users/${userId}/history`);
    if (!res.ok) return [];
    return res.json();
  }
};
