import { Router } from "express";
import { User } from "../config/models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {requireJwtCookie } from "../middleware/auth.middleware.js";

const router = new Router();

/** Registro local usando bcrypt */
router.post('/register', async (req,res)=> {
    try{
        const {first_name, last_name, email, age, password} = req.body;
         if(!first_name || !last_name || !email || !password){
           return res.status(400).json({error: "Todos los datos son requeridos"});
        };

        const exist = await User.findOne({email});
        if(exist) return res.status(400).json({error: "El Email ingresado ya esta registrado"});
        
    // Usar hashSync para encriptar la contraseña (requisito solicitado)
    const hash = bcrypt.hashSync(password, 10);

    const user = new User({first_name, last_name, email, age, password: hash})
        await user.save();

        res.status(201).json({message : "Usuario Registrado con exito", user:user});

    }catch(error){
        res.status(500).json({error: error.message})
    }

})

/** JWT */
router.post("/jwt/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Faltan Credenciales" });
    const u = await User.findOne({ email });
    if (!u) return res.status(400).json({ error: "Credenciales inválidas" });
    const ok = await bcrypt.compare(password, u.password);
    if (!ok) return res.status(400).json({ error: "Password inválido" });

    const payload = { sub: String(u._id), email: u.email, role: u.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

    // Cookie HttpOnly
    res.cookie('access_token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 60 * 60 * 1000,
        path: '/'
    })

    res.json({ message: "Login OK (JWT en Cookie)"});
});

router.get("/jwt/me", requireJwtCookie, async (req, res) => {
    
    const user = await User.findById(req.user._id).lean();
    if (!user) return res.status(404).json({ error: "Usuario No encontrado" });
    const { first_name, last_name, email, age, role } = user;
    res.json({ user: { first_name, last_name, email, age, role  } });
});

router.post('/jwt/logout', (req,res) => {
    res.clearCookie('access_token', {path: '/'});
    res.json({message: 'Logout OK - Cookie de JWT Borrada'})
})



export default router;