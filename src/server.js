
import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.js";
import clienteRoutes from "./routes/cliente.routes.js";
import veiculoRoutes from "./routes/veiculo.routes.js";
import ordemServicoRoutes from "./routes/ordemServico.routes.js";
import authRoutes from "./routes/auth.routes.js";
import publicoRoutes from "./routes/publico.routes.js";

const app = express();

// Configurações da aplicação
app.use(cors());
app.use(express.json());

app.use("/clientes", clienteRoutes);
app.use("/veiculos", veiculoRoutes);
app.use("/ordens-servico", ordemServicoRoutes);
app.use("/auth", authRoutes);
app.use("/acompanhamento", publicoRoutes);

// Rota principal
app.get("/", (req, res) => {
  res.status(200).json({
    mensagem: "API AutoRestor funcionando!",
    projeto: "Plataforma de Gestão de Restaurações Automotivas",
    versao: "1.0.0"
  });
});

// Rota para verificar o servidor e o banco de dados
app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "OK",
      servidor: "Funcionando",
      bancoDeDados: "Conectado"
    });
  } catch (error) {
    res.status(500).json({
      status: "ERRO",
      bancoDeDados: "Desconectado"
    });
  }
});

// Inicialização do servidor
const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    await prisma.$connect();

    app.listen(PORT, () => {
      console.log(`API AutoRestor executando na porta ${PORT}`);
      console.log(`Acesse: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Erro ao conectar ao banco de dados:", error);
    process.exit(1);
  }
}

iniciarServidor();
