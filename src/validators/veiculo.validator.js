
import { z } from "zod";

export const criarVeiculoSchema = z.object({
  idCliente: z.string().min(1, "Informe o cliente do veículo"),
  marca: z.string().trim().min(2, "Informe a marca"),
  modelo: z.string().trim().min(2, "Informe o modelo"),
  ano: z.number().int().min(1900).max(2100).optional(),
  placa: z.string().trim().min(7, "Informe uma placa válida"),
  cor: z.string().trim().optional()
});

export const atualizarVeiculoSchema = criarVeiculoSchema
  .omit({ idCliente: true })
  .partial();
