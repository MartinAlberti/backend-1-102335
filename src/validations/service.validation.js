import { z } from "zod";
const servicesSchema = z
  .object({
    name: z.string().trim().min(1, "El nombre es obligatorio"),
    description: z.string().trim().min(1, "La descripcion es obligatoria"),
    duration: z.number().min(1, "La duracion debe de ser al menos 1 minuto"),
    price: z.number().min(0, "El precio no puede ser negativo"),
    category: z.string().trim().min(1, "La categoria es obligatoria"),
    available: z.boolean(),
  })
  .strict();

// Solo en POST, available puede omitirse y lo toma como true
export const createServiceSchema = servicesSchema.extend({
  available: z.boolean().default(true),
});

//PUT acepta campos parciales, pero no un objeto vacio
//Usamos el mismo esquema SIN default, para no modificar default involuntariamente.
export const updateServiceSchema = servicesSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0,
{message : "Debe enviar al menos un campo para actualizar"});
