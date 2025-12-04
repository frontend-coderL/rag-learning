import { ChromaClient } from "chromadb";

/**
 * 一个简单的本地嵌入函数，实现将文本映射到固定维度向量
 */
class SimpleEmbeddingFunction {
  /**
   * 将文本数组生成向量嵌入
   */
  async generate(texts) {
    const dim = 16;
    return texts.map((t) => {
      const v = new Array(dim).fill(0);
      for (let i = 0; i < t.length; i++) {
        const code = t.charCodeAt(i);
        v[code % dim] += 1;
      }
      const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
      return v.map((x) => x / norm);
    });
  }
  /**
   * 查询文本的嵌入，默认与 generate 相同
   */
  async generateForQueries(texts) {
    return this.generate(texts);
  }
  defaultSpace() {
    return "cosine";
  }
}

/**
 * 初始化 Chroma 客户端并进行集合的创建/获取、写入与查询
 */
async function main() {
  // 使用 host/port/ssl，避免使用已弃用的 path 参数
  const client = new ChromaClient({ host: "localhost", port: 8000, ssl: false });

  // 若集合已存在则复用，避免 ChromaUniqueError
  const collection = await client.getOrCreateCollection({
    name: "test_chromadb_collection",
    embeddingFunction: new SimpleEmbeddingFunction(),
  });

  // 使用 upsert 保证重复运行脚本也不会因重复 id 报错
  await collection.upsert({
    ids: ["id1", "id2"],
    documents: ["This is a document about pineapple", "This is a document about oranges"],
  });

  // 查询集合中的文档
  const results = await collection.query({
    queryTexts: ["This is a query document about hawaii"],
    nResults: 2,
  });

  console.log("Query results:", results);
}

main().catch((err) => {
  console.error("Chroma script failed:", err);
  process.exitCode = 1;
});
