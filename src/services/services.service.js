// a la clase ServicesServices le asignas una propiedad // Prototyping

import { RESPONSES_STATUS } from "../constants/resStatus.js";

// Javascript no es un lenguaje orientado a objetos
const REQUIRED_FIELDS = [
  "name",
  "description",
  "price",
  "duration",
  "category",
  "available",
];

function invalid(message) {
  const error = new Error(message);
  error.code = "VALIDATION_ERROR";
  return error;
}

export default class ServicesService {
  constructor(repository) {
    this.repository = repository;
  }



  getServices() {
    return this.repository.getAll();
  }
  async getPaginatedServices(query = {}, basePath = "/api/services") {
    const {
      category,
      available,
      sortBy = "price",
      order = "asc",
      page = "1",
      limit = "3",
    } = query;
    const filter = {};
    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        throw invalid("Category debe ser un texto");
      }
      filter.category = category.trim();
    }
    if (available !== undefined) {
      if (available !== "true" && available !== "false") {
        throw invalid("Category debe ser true o false");
      }
      filter.available = available === "true";
    }
    if (!["price", "name", "duration"].includes(sortBy)) {
      throw invalid("sortBy debe ser price, name o duration");
    }
    if (!["asc", "desc"].includes(order)) {
      throw invalid("Order debe ser asc o desc");
    }

    const sort = { [sortBy]: order === "asc" ? 1 : -1, _id: 1 };

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (
      typeof page !== "string" ||
      !Number.isInteger(pageNumber) ||
      pageNumber < 1
    ) {
      throw invalid("page debe ser un numero entero mayor a 1");
    }
    if (
      typeof limit !== "string" ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      throw invalid("limit debe ser un numero entero entre 1 y 100");
    }
    //pageNumber : numero de pagina solicitada
    //limitNumer: cantidad de documentos por pagina
    //skip: Restamos 1 porque la primera pagina no debe saltar ningun documento
    const skip = (pageNumber - 1) * limitNumber;
    if (!Number.isInteger(skip)) throw invalid("page fuera de rango");

    const { services, total } = await this.repository.getPaginated(
      filter,
      sort,
      skip,
      limitNumber,
    );
    //Calcular el total de paginas, redondeando hacia arriba
    const totalPages = Math.ceil(total / limitNumber);
    //Verificamos si existe una pagina anterior
    const hasPrevPage = totalPages > 0 && pageNumber > 1;
    //Verificamos si existe una pagina siguiente
    const hasNextPage = pageNumber < totalPages;

    //Si existe una pagina anterior, obtenemos su numero
    const prevPage = hasPrevPage ? Math.min(pageNumber - 1, totalPages) : null;
    //Si existe una pagina siguiente,le sumamos 1 a la pagina actual
    //Si no existe, devolvemos null
    const nextPage = hasNextPage ? pageNumber + 1 : null;

    const link = (target) => {
      const params = new URLSearchParams({
        ...filter,
        page: target,
        limit: limitNumber,
        sortBy,
        order,
      });
      return `${basePath}?${params}`;
    };

    return {
      payload: services,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages,
      hasPrevPage,
      hasNextPage,
      prevPage,
      nextPage,
      prevLink: hasPrevPage ? link(prevPage) : null,
      nextLink: hasNextPage ? link(nextPage) : null,
    };
  }

  getServiceById(id) {
    return this.repository.getById(id);
  }

  async addService(data) {
  
    const { name, description, duration, price, category, available } = data;
    const service = await this.repository.create({
      name,
      description,
      duration,
      price,
      category,
      available,
    });
    return { payload: service, status: RESPONSES_STATUS.CREATED };
  }

  async updateService(id, data) {
    const updatedData = {};
    for (const field of REQUIRED_FIELDS) {
      if (data[field] !== undefined) updatedData[field] = data[field];
    }

    const service = await this.repository.update(id, updatedData);
    if (!service) {
      return {
        status: RESPONSES_STATUS.NOT_FOUND,
        message: "Servicio no encontrado",
      };
    }
    return { status: RESPONSES_STATUS.SUCCESS, payload: service };
  }

  async delete(id) {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      return {
        payload: id,
        status: RESPONSES_STATUS.NOT_FOUND,
        message: "No se encontró el servicio",
      };
    }
    return { payload: id, status: RESPONSES_STATUS.DELETED };
  }
}
