import Order from '../models/order.mjs';
import User from '../models/user.mjs';

export const createOrder = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.product');
    if (!user.cart || user.cart.length === 0)
      return res.status(400).json({ message: 'Cart is empty' });

    const items = user.cart.map(i => ({
      product:  i.product._id,
      name:     i.product.name,
      price:    i.product.price,
      quantity: i.quantity,
    }));
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      shippingAddress: req.body.shippingAddress,
    });

    user.cart = [];
    await user.save();

    res.status(201).json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ orders });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
