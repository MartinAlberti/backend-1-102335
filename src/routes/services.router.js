import { Router } from "express";
// Controllers
import {
  updateService,
  createService,
  deleteService,
  getServiceById,
  getServices,
} from "../controllers/services.controller.js";

import { validate } from "../middlewares/validate.middleware.js";
import {
  createServiceSchema,
  updateServiceSchema,
} from "../validations/service.validation.js";

//Router
const router = Router();

//GET "/api/services"
router.get("", getServices);
//GET "/api/services/:id"
router.get("/:id", getServiceById);
//POST "/api/services"
router.post("", validate(createServiceSchema), createService);
//DELETE "/api/services/:id"
router.delete("/:id", deleteService);

router.put("/:id", validate(updateServiceSchema), updateService);

export default router;
