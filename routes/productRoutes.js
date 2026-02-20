import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {createProduct, getProductsByRestaurant, getProductById, updateProduct, deleteProduct,} from '../controllers/productController.js';
import { productUpload } from '../middleware/upload.js';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.post('/', productUpload.array('images', 5), createProduct);
router.get('/', getProductsByRestaurant);
router.get('/:productId', getProductById);
router.put('/:productId', productUpload.array('images', 5), updateProduct);

router.delete('/:productId', deleteProduct);

export default router;