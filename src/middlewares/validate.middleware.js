import { RESPONSES_STATUS } from "../constants/resStatus.js";

export function validate(schema, source = "body") {
  return (req, res, next) => {
    //Validamos los datos vienen contra el esquema
    const result = schema.safeParse(req[source]);
    //Si la validacion falla, detenemos la peticion.
    if (!result.success) {
      //Recorremos los errores encontrados por zod
      const details = result.error.issues.map((issue) => ({
        //Obtenemos el nombre del campo que produjo el error
        field: issue.path.join(".") || source,
        //Obtenemos el mensaje de error generado por zod
        message: issue.message,
      }));

      //Devolvemos un error 400 sin continuar hacia el controller
      return res.status(400).json({
        status: RESPONSES_STATUS.BAD_REQUEST,
        //Mostramos el campo y el mensaje del primer error encontrado
        message:
          "Datos invalidos: " + details[0].field + " - " + details[0].message,
        //Incluimos todos los errores encontrados
        details,
      });
    }

    //Reemplazamos los datos originales por los datos validados por zod.
    req[source] = result.data;
    //Si la validacion fue exitosa, contunuamos hacia el siguiente middleware o controller
    next();
  };
}
