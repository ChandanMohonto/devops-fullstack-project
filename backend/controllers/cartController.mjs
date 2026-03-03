// ---- CART ----
import User from '../models/user.mjs';
import Product from '../models/product.mjs';

// We store cart inside user document for simplicity (mirrors original project)
// We add a cart field to the User model dynamically here
import mongoose from 'mongoose';

// Cart schema embedded in user
const cartItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  quantity: { type: Number, default: 1 },
}, { _id: false });

// Patch User model to include cart if not already defined
if (!User.schema.paths.cart) {
  User.schema.add({ cart: [cartItemSchema] });
}

export const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.product');
    res.json({ cart: user.cart || [] });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const user = await User.findById(req.user._id);
    const existing = user.cart?.find(i => i.product?.toString() === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      user.cart = user.cart || [];
      user.cart.push({ product: productId, quantity });
    }
    await user.save();
    const updated = await User.findById(req.user._id).populate('cart.product');
    res.json({ cart: updated.cart });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const user = await User.findById(req.user._id);
    const item = user.cart?.find(i => i.product?.toString() === req.params.productId);
    if (!item) return res.status(404).json({ message: 'Item not in cart' });
    if (quantity <= 0) {
      user.cart = user.cart.filter(i => i.product?.toString() !== req.params.productId);
    } else {
      item.quantity = quantity;
    }
    await user.save();
    const updated = await User.findById(req.user._id).populate('cart.product');
    res.json({ cart: updated.cart });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const removeFromCart = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id,
      { $pull: { cart: { product: req.params.productId } } }
    );
    res.json({ message: 'Item removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const clearCart = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { cart: [] });
    res.json({ message: 'Cart cleared' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
