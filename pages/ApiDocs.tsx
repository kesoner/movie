import React from 'react';

const ApiDocs: React.FC = () => {
  return (
    <div className="animate-fade-in space-y-10 max-w-4xl mx-auto pb-20">
      <div className="border-b border-gray-800 pb-6">
        <h1 className="text-3xl font-bold mb-2">API 介面文件</h1>
        <p className="text-gray-400">寶島映像 後端服務串接說明</p>
      </div>

      {/* Movies */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#2A9D8F] flex items-center gap-2">
          <span className="bg-[#2A9D8F]/20 px-2 py-1 rounded text-xs text-[#2A9D8F]">MOVIE</span>
          影片資料
        </h2>

        <div className="bg-[#1a1a1a] rounded-xl border border-gray-800 overflow-hidden">
          <div className="bg-[#222] p-4 flex gap-3 items-center border-b border-gray-700">
            <span className="bg-green-600 text-white px-2 py-0.5 rounded text-xs font-bold">GET</span>
            <code className="text-sm font-mono text-green-400">/movies</code>
            <span className="text-gray-400 text-sm ml-auto">取得所有影片列表</span>
          </div>
          <div className="p-4 space-y-2">
            <p className="text-sm text-gray-300">回傳包含縮圖、簡介與評分的影片陣列。</p>
          </div>
        </div>

        <div className="bg-[#1a1a1a] rounded-xl border border-gray-800 overflow-hidden">
          <div className="bg-[#222] p-4 flex gap-3 items-center border-b border-gray-700">
            <span className="bg-green-600 text-white px-2 py-0.5 rounded text-xs font-bold">GET</span>
            <code className="text-sm font-mono text-green-400">/movies/{'{id}'}</code>
            <span className="text-gray-400 text-sm ml-auto">取得單一影片詳情</span>
          </div>
        </div>
      </section>

      {/* AI Review */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-purple-400 flex items-center gap-2">
          <span className="bg-purple-900/50 px-2 py-1 rounded text-xs text-purple-300">AI AGENT</span>
          智慧影評
        </h2>

        <div className="bg-[#1a1a1a] rounded-xl border border-gray-800 overflow-hidden">
          <div className="bg-[#222] p-4 flex gap-3 items-center border-b border-gray-700">
            <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-xs font-bold">POST</span>
            <code className="text-sm font-mono text-blue-400">/ai/review</code>
            <span className="text-gray-400 text-sm ml-auto">生成客製化影評</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-700">
            <div className="p-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Request Body</h4>
              <pre className="bg-black p-3 rounded text-xs text-gray-300 overflow-x-auto">
                {`{
  "user_id": "u-101",
  "movie_id": "m-001",
  "focus": "acting", 
  "tone": "critical",
  "length": "medium"
}`}
              </pre>
              <div className="mt-2 text-xs text-gray-400">
                <p>focus: acting | story | visuals</p>
                <p>tone: professional | humorous | critical</p>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Response JSON</h4>
              <pre className="bg-black p-3 rounded text-xs text-gray-300 overflow-x-auto">
                {`{
  "summary": "這部電影展現了...",
  "pros": ["強大的敘事", "視覺震撼"],
  "cons": ["節奏緩慢"],
  "score": {
    "story": 8.5,
    "visuals": 9.0,
    "acting": 8.0,
    "overall": 8.5
  },
  "personalizedComment": "既然你喜歡..."
}`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* RAG */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-yellow-400 flex items-center gap-2">
          <span className="bg-yellow-900/50 px-2 py-1 rounded text-xs text-yellow-300">RAG</span>
          向量檢索推薦
        </h2>

        <div className="bg-[#1a1a1a] rounded-xl border border-gray-800 overflow-hidden">
          <div className="bg-[#222] p-4 flex gap-3 items-center border-b border-gray-700">
            <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-xs font-bold">POST</span>
            <code className="text-sm font-mono text-blue-400">/recommendations/rag</code>
            <span className="text-gray-400 text-sm ml-auto">語意搜索推薦</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-700">
            <div className="p-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Request Body</h4>
              <pre className="bg-black p-3 rounded text-xs text-gray-300 overflow-x-auto">
                {`{
  "user_id": "u-101",
  "movie_id": "m-001",
  "limit": 3,
  "explain": true
}`}
              </pre>
            </div>
            <div className="p-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Response JSON</h4>
              <pre className="bg-black p-3 rounded text-xs text-gray-300 overflow-x-auto">
                {`{
  "recommendations": [
    {
      "movie": { ... },
      "reason": "這部片同樣探討了...",
      "similarityScore": 92
    }
  ],
  "contextUsed": "Plot vector similarity"
}`}
              </pre>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ApiDocs;