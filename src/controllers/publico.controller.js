
import { prisma } from "../config/prisma.js";
import { createHash } from "crypto";

// Acompanhamento público de veículo pelo token QR Code
export async function acompanharVeiculo(req, res) {
  try {
    const { token } = req.params;

    if (!token || token.length !== 64) {
      return res.status(404).json({
        mensagem: "Veículo não encontrado."
      });
    }

    // Calcula o hash do token recebido.
    const qrCodeHash = createHash("sha256")
      .update(token)
      .digest("hex");

    const veiculo = await prisma.veiculo.findUnique({
      where: {
        qrCodeHash
      },
      select: {
        id: true,
        marca: true,
        modelo: true,
        ano: true,
        cor: true,
        ordensServico: {
          where: {
            visivelPublicamente: true
          },
          orderBy: {
            dataInicio: "desc"
          },
          select: {
            id: true,
            dataInicio: true,
            dataPrevisao: true,
            status: true,
            descricaoGeral: true,
            etapas: {
              where: {
                visivelPublicamente: true
              },
              orderBy: {
                dataRegistro: "asc"
              },
              select: {
                id: true,
                titulo: true,
                descricao: true,
                dataRegistro: true,
                midias: {
                  where: {
                    visivelPublicamente: true
                  },
                  orderBy: {
                    dataUpload: "asc"
                  },
                  select: {
                    id: true,
                    urlArquivo: true,
                    tipo: true,
                    dataUpload: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!veiculo) {
      return res.status(404).json({
        mensagem: "Veículo não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Acompanhamento encontrado com sucesso!",
      veiculo
    });

  } catch (error) {
    console.error("Erro no acompanhamento público:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao consultar o acompanhamento."
    });
  }
}
