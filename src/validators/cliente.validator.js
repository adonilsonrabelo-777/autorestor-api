
import { z } from "zod";

export const criarClienteSchema = z.object({
  nome: z.string().trim().min(3, "O nome deve ter pelo menos 3 caracteres"),
  telefone: z.string().trim().min(8, "Informe um telefone válido"),
  email: z.string().trim().email("E-mail inválido").optional().or(z.literal("")),
  cpfCnpj: z.string().trim().optional().or(z.literal(""))
});

export const atualizarClienteSchema = criarClienteSchema.partial();
