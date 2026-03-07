import express from 'express';
import morgan from 'morgan';
import usersRoutes from './routes/users.route.js';
import authRoutes from './routes/auth.route.js';
import tasksRoutes from './routes/task.route.js';
import { autenticateToken } from "./midlewares/autenticate.midleware.js";

const app = express();
//Middlewares
app.use(morgan('combined'));
app.use(express.json());
//Rutas
app.use('/api/users/', usersRoutes);
app.use('/api/login/', authRoutes);
app.use('/api/tasks/',autenticateToken, tasksRoutes);

app.get('/', (req,res)=>{
    res.send('Is Alive!');
});
export default app;
