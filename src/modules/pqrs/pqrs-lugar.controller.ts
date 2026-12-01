import type { Request, Response } from "express";
import { z } from "zod";
import { getDb } from "../../config/database.js";

const esquema = z.object({
  titulo: z.string().trim().min(3).max(80),
  descripcion: z.string().trim().min(5).max(500),
  tipo: z.enum(["peticion", "queja", "reclamo", "sugerencia"]),
  correoAnonimo: z.string().trim().max(254).pipe(z.email()),
  lugar: z.object({
    id: z.string().trim().min(1).max(128),
    nombre: z.string().trim().min(1).max(80),
    coordenadas: z.tuple([
      z.number().min(-90).max(90),
      z.number().min(-180).max(180),
    ]),
  }),
});

export async function crearPqrsLugar(req: Request, res: Response) {
  const resultado = esquema.safeParse(req.body);

  if (!resultado.success) {
    return res.status(400).json({
      error: "Revisa el tipo, el título, la descripción, el correo y el lugar.",
    });
  }

  const { insertedId } = await getDb().collection("pqrs_lugares").insertOne({
    ...resultado.data,
    estado: "pendiente",
    activo: true,
    anonimo: true,
    creadoPor: "anonimo",
    createdAt: new Date(),
  });

  return res.status(201).json({
    message: "PQRS creada exitosamente",
    data: { id: insertedId, lugar: resultado.data.lugar },
  });
}