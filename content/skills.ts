type Group = { name: string; keys: [label: string, logo?: string][] };

export const skills: Group[] = [
  { name: "Languages", keys: [
    ["Java", "java"], ["Python", "python"], ["C", "c"], ["C++", "c-plusplus"],
    ["JavaScript", "javascript"], ["TypeScript", "typescript-icon"], ["SQL"], ["Go", "go"],
  ] },
  { name: "Backend", keys: [
    ["Spring Boot", "springboot"], ["FastAPI", "fastapi-icon"], ["Node.js", "nodejs-icon"],
    ["Express.js", "express"], ["REST APIs"], ["GraphQL", "graphql"], ["gRPC", "grpc"],
  ] },
  { name: "Frontend", keys: [
    ["React.js", "react"], ["Next.js", "nextjs-icon"], ["Angular", "angular"],
    ["Tailwind CSS", "tailwindcss-icon"], ["Redux", "redux"], ["Three.js", "threejs"],
  ] },
  { name: "Databases", keys: [
    ["PostgreSQL", "postgresql"], ["MongoDB", "mongodb-icon"], ["MySQL", "mysql-icon"],
    ["Redis", "redis"], ["Supabase", "supabase-icon"], ["Firebase", "firebase-icon"],
  ] },
  { name: "AI & ML", keys: [
    ["PyTorch", "pytorch-icon"], ["TensorFlow", "tensorflow"], ["Scikit-learn", "scikitlearn"],
    ["Hugging Face", "hugging-face-icon"], ["LangChain", "langchain-icon"], ["RAG"], ["NLP"], ["LLMs"],
  ] },
  { name: "Cloud & DevOps", keys: [
    ["AWS", "aws"], ["Docker", "docker-icon"], ["Kubernetes", "kubernetes"],
    ["GitHub Actions", "github-actions"], ["Linux", "linux-tux"], ["Nginx", "nginx"], ["CI/CD"],
  ] },
  { name: "System Engineering", keys: [
    ["Microservices"], ["WebRTC", "webrtc"], ["WebSockets"], ["Apache Kafka", "kafka-icon"], ["Distributed Systems"],
  ] },
  { name: "Core CS", keys: [
    ["Data Structures and Algorithms"], ["OOP"], ["DBMS"], ["Operating Systems"], ["Computer Networks"], ["System Design"],
  ] },
];
