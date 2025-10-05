import { Router } from "express";
import { User } from "../config/models/user.model.js";
import mongoose from "mongoose";
import {requireJwtCookie, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireJwtCookie)

//GET
router.get('/', async (req, res) => {
    try{
        const users = await User.find();
        res.status(200).json({"users": users})
    }catch(error){
        res.status(500).json({ error: error.message })
    }
})

//POST
router.post('/', requireRole('admin'),async (req, res) => {
    try{
        let { name, email, age} = req.body
        if(!name || !email || !age ){
            res.status(400).json({error: "Todos los datos son requeridos"});
        };

        email = String(email).trim().toLowerCase();
        //chequeo rapido para validar si existe
        const emailInUse = await User.exists({email});
        if(emailInUse){
            return res.status(400).json({error: `El Email ${email} ya esta en uso.!`});
        }

        const user = new User({ name, email, age})
        await user.save();

        res.status(201).json({"message": "Usuario creado con exito.!", "user": user})
    }catch(error){
        res.status(500).json({ error: error.message })
    }
})


//GET BY ID
router.get('/:id', requireRole('admin', 'user'), async (req, res) =>{
    try{
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({error: "Formato de ID invalido"});
        }
        const user = await User.findById(req.params.id);
        if(!user) return res.status(404).json({ error: "El usuario no existe.!" })
            res.status(200).json({ "user" : user})
    }catch(error){
        res.status(500).json({error: error.message})
    }
})


//PUT
router.put('/:id', requireRole('admin'), async (req, res) => {
    try{
        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(400).json({ error: "Formato de ID invalido" })
        }
        const user = await User.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if(!user) return res.status(404).json({error : "El usuario no existe"})
        res.status(200).json({"message": "Usuario actualizado con exito", "user": user})
    }catch(error){
        res.status(500).json({ error: error.message })
    }
})

//DELETE
router.delete('/:id',requireRole('admin'), async (req, res) => {
    try{
        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(400).json({ error: "Formato de ID invalido" })
        }
        const user = await User.findByIdAndDelete(req.params.id);
        if(!user) return res.status(404).json({error : "El usuario no existe"})
        res.status(204).json()
    }catch(error){
        res.status(500).json({ error: error.message })
    }
})

export default router;