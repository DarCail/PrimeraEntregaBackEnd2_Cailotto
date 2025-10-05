import { Router } from "express";
import { requireJwtCookie } from "../middleware/auth.middleware.js";
import { User } from "../config/models/user.model.js";

const router = Router();

// Ruta /current que valida el JWT (por cookie) y devuelve datos del usuario
router.get('/current', requireJwtCookie, async (req, res) => {
  try {
    if (!req.user || !req.user._id) return res.status(401).json({ error: 'No autenticado' });
    const user = await User.findById(req.user._id).lean();
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    const { first_name, last_name, email, age, role, _id } = user;
    res.json({ user: { _id, first_name, last_name, email, age, role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
