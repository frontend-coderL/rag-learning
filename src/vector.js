import { AlibabaTongyiEmbeddings } from "@langchain/community/embeddings/alibaba_tongyi";
import "dotenv/config";

const model = new AlibabaTongyiEmbeddings({
  apiKey: process.env.ALIBABA_API_KEY,
});
const res = await model.embedQuery("What would be a good company name a company that makes colorful socks?");
console.log(res);
