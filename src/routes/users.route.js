import { Router } from "express";
import userController from "../controllers/user.controller.js";
import validate from "../validators/validate.js";
import { schema } from '../validators/uservalidate.js'; 
import { autenticateToken } from "../midlewares/autenticate.midleware.js";

const router = Router();

router
.route('/')
.get(userController.get)
.post(validate(schema), userController.create);

router
.route('/list/pagination')
.get(userController.paginacion)

router
.route('/:id')
.get(autenticateToken,userController.find)
.put(autenticateToken,validate(schema),userController.update)
.delete(autenticateToken,userController.eliminar)
.patch(autenticateToken,userController.activateInactivate);

router
.route('/:id/tasks')
.get(autenticateToken,userController.getTasks);

export default router;