import { User } from '../models/user.js';
import { Task } from '../models/task.js';
import logger from '../logs/logger.js';
import { Status } from '../constants/index.js';
import { where } from 'sequelize';
import { Op } from 'sequelize';
import { encriptar } from '../common/bycript.js';


async function create(req, res){
    const {username, password} = req.body;
    try {
        const newUser = await User.create({
            username,
            password,
        });
        return res.json(newUser)
    } catch (error) {
        logger.error(error);
        return res.json(error.message)
    }

};

async function get(_req, res){//_req variable no usada
    try {
        const users = await User.findAndCountAll({
            attributes: ['id','username','password', 'status'],
            order: [['id','DESC']],
            where: {
                status: Status.ACTIVE,
            }
        });
        return res.json({
            total: users.count,
            data: users.rows,
        });
    } catch (error) {
        logger.error(error);
        return res.json(error.message)
    }
};

async function find(req,res) {
    const { id } = req.params;
    try {
        const user = await User.findOne({
            attributes: ['username','status'],
            where: {
                id,
            }
        });
        if (!user) return res.status(404).json({msg:"Ususario no encontrado"});
        res.json(user);
    } catch (error) {
        logger.error(error);
        return res.json(error.message)
    }
};

const update = async (req,res)=>{
    const { id } = req.params;
    const {username, password} = req.body;
    const passwordHash = await encriptar(password);
    try {
        const user = await User.update({
                username,
                password: passwordHash,
            },
            {
                where: {id},
            }
        );
        return res.json(user)
    } catch (error) {
        logger.error(error);
        return res.json(error.message)
    }
};

const eliminar = async (req,res)=>{
     const { id } = req.params;
     try {
        await Task.destroy({
            where: {userId: id},
        });
        await User.destroy({
            where: {id},
        });
        return res.sendStatus(204);
     } catch (error) {
        logger.error(error);
        return res.json(error.message)
     }
};

const activateInactivate = async (req,res)=>{
    const { id } = req.params;
    const {status} = req.body;

    if(!status) return res.status(400).json({message: "No existe el status."});
        try {
            const user = await User.findByPk(id);

            if (user.status === status) 
                return res
                .status(409)
                .json({message: `El usuario ya se encuentra ${status}`});

            user.status = status;
            await user.save();        
            res.json(user);
        } catch (error) {
            logger.error(error);
            return res.json(error.message)
    }
};

const paginacion = async (req, res) => {

    const page = Math.max(1, parseInt(req.query.page)) || 1;    // Página actual
    const limit = parseInt(req.query.limit) || 10; // Elementos por página
    const username = req.query.search;
    const orderBy = req.query.orderBy;
    const { orderDir = 'DESC' } = req.query;

    const offset = (page - 1) * limit;             // Cálculo del salto

    try {   
        const where = {};
        const columPermitidas = ['id', 'username', 'status'];
        const targetColumn = columPermitidas.includes(orderBy) ? orderBy : 'id';
        const targetOrder = orderDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
        if (username) {
            where.username = { [Op.iLike]: `%${username}%` }; // iLike es case-insensitive en Postgres
        }
        
        const { count, rows } = await User.findAndCountAll({
            attributes: ['id','username','status'],
            where,
            limit: parseInt(limit),
            offset: offset,
            order: [[targetColumn, targetOrder]]
        });

        return res.json({
            total: count,
            page: page,
            pages: Math.ceil(count / limit),  
            data: rows
        });

    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const getTasks =  async(req,res)=>{
    const { id } = req.params;

    try {
        const user = await User.findOne({
        attributes: ['username'],            
            include: [
                {model: Task,
                    attributes: ['name','done'],
                },
            ],
            where: {id},
        });

        return res.json(user);
    } catch (error) {
        logger.error(error);
        return res.status(500).json({ message: error.message });
    }
};

export default {
    create,
    get,
    find,
    update,
    eliminar,
    activateInactivate,
    paginacion,
    getTasks,
};
