import { z } from "zod";
const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, "ID es invalido");

export const createBookingSchema = z
  .object({
    clientName: z.string().trim().min(1, "El nombre es obligatorio"),
    clientEmail: z.string().trim().email("Email invalido"),
    date: z.string().trim().min(1, "La fecha es obligatoria"),
    time: z.string().trim().min(1, "La hora es obligatoria"),
    //Enum() limita los valores permitidos.
    //optional() permite que el cliente no envie este campo
    status: z.enum(["pending", "confirmed", "cancelled"]).optional(),

    //Define un array de objetos que representan los servicios asociados a una reserva

    services: z
      .array(
        z.object({
          //Valida que el ID de l servicio tenga formato de ObjectId
          service: objectId,
          //Cantidad debe ser un numero entero y mayor a 0
          quantity: z.number().int().positive(),
        }),
      )
      //max(0) obliga a que el array este vacio al crear la reserva
      //Los servicios se agregaran posteriormente mediante su propio endponit
      .max(0, "Agregue los servicios por el endpont de la reserva")
      .optional(),
    //Strict() impide que el cliente envie propiedades que no estan definicas en este esquema
  })
  .strict();

  //Esta ruta recibe los Ids por params, no body
  export const addServiceParamsSchema = z.object({
    bid:objectId,
    sid: objectId
  }).strict()

  //La ruta  no necesita body. cada llamada agrega una unidad
  export const addServiceBodySchema = z.object({}).strict().optional()

