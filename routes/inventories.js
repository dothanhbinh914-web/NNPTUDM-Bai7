var express = require('express');
var router = express.Router();
let inventoryModel = require('../schemas/inventories')

// GET all inventories (join với product)
router.get('/', async function (req, res, next) {
    try {
        let data = await inventoryModel.find().populate({
            path: 'product',
            select: 'title slug price images category',
            populate: {
                path: 'category',
                select: 'name slug'
            }
        })
        res.send(data)
    } catch (error) {
        res.status(500).send(error.message)
    }
})

// GET inventory by ID (join với product)
router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await inventoryModel.findById(id).populate({
            path: 'product',
            select: 'title slug price images category',
            populate: {
                path: 'category',
                select: 'name slug'
            }
        })
        if (!result) {
            return res.status(404).send("ID NOT FOUND")
        }
        res.send(result)
    } catch (error) {
        res.status(404).send(error.message)
    }
})

// POST add_stock - Tăng stock theo quantity
router.post('/add_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send("product và quantity (> 0) là bắt buộc")
        }
        let inventory = await inventoryModel.findOne({ product })
        if (!inventory) {
            return res.status(404).send("Không tìm thấy inventory cho product này")
        }
        inventory.stock += quantity;
        await inventory.save()
        res.send(inventory)
    } catch (error) {
        res.status(500).send(error.message)
    }
})

// POST remove_stock - Giảm stock theo quantity
router.post('/remove_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send("product và quantity (> 0) là bắt buộc")
        }
        let inventory = await inventoryModel.findOne({ product })
        if (!inventory) {
            return res.status(404).send("Không tìm thấy inventory cho product này")
        }
        if (inventory.stock < quantity) {
            return res.status(400).send("Không đủ hàng trong kho")
        }
        inventory.stock -= quantity;
        await inventory.save()
        res.send(inventory)
    } catch (error) {
        res.status(500).send(error.message)
    }
})

// POST reservation - Giảm stock và tăng reserved theo quantity
router.post('/reservation', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send("product và quantity (> 0) là bắt buộc")
        }
        let inventory = await inventoryModel.findOne({ product })
        if (!inventory) {
            return res.status(404).send("Không tìm thấy inventory cho product này")
        }
        if (inventory.stock < quantity) {
            return res.status(400).send("Không đủ hàng để đặt trước")
        }
        inventory.stock -= quantity;
        inventory.reserved += quantity;
        await inventory.save()
        res.send(inventory)
    } catch (error) {
        res.status(500).send(error.message)
    }
})

// POST sold - Giảm reserved và tăng soldCount theo quantity
router.post('/sold', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send("product và quantity (> 0) là bắt buộc")
        }
        let inventory = await inventoryModel.findOne({ product })
        if (!inventory) {
            return res.status(404).send("Không tìm thấy inventory cho product này")
        }
        if (inventory.reserved < quantity) {
            return res.status(400).send("Số lượng đặt trước không đủ")
        }
        inventory.reserved -= quantity;
        inventory.soldCount += quantity;
        await inventory.save()
        res.send(inventory)
    } catch (error) {
        res.status(500).send(error.message)
    }
})

module.exports = router;
