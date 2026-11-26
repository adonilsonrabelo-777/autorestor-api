
import { z } from "zod";

export const criarOrdemServicoSchema = z.object({
    idVeiculo: z.string().min(1, "Informe o veículo da ordem de serviço"),

    dataPrevisao: z.string()
        .datetime("Informe uma data de previsão válida")
        .optional(),

    status: z.enum([
        "ABERTA",
        "EM_ANDAMENTO",
        "CONCLUIDA",
        "CANCELADA"
    ]).optional(),

    descricaoGeral: z.string()
        .trim()
        .min(5, "A descrição deve ter pelo menos 5 caracteres"),

    visivelPublicamente: z.boolean().optional()
});

export const atualizarOrdemServicoSchema = criarOrdemServicoSchema
    .omit({ idVeiculo: true })
    .partial();
