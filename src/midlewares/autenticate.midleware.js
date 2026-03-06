import jwt from 'jsonwebtoken';
import env from '../config/env.js';


export function autenticateToken(req,res,next){
    //obtener el token de la cabecera de la autorizacion
    const authHeader = req.headers['authorization'];
    const token =  authHeader && authHeader.split(' ')[1];

    if (token == null) return res.sendStatus(401);

    //Verificamos y decodificamos el token
    jwt.verify(token,env.jwt_secret, (err, user)=>{
        if(err) return res.sendStatus(403);

        req.user = user;
        next();
    });

}