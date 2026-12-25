const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

// Input validation
function validateInternship(req, res, next) {
    const { title, company, domain, location, workMode, description } = req.body || {};
    const errors = [];

    if (typeof title !== 'string' || !title.trim()) errors.push('Valid title is required');
    if (typeof company !== 'string' || !company.trim()) errors.push('Valid company name is required');
    if (typeof domain !== 'string' || !domain.trim()) errors.push('Valid domain is required');
    if (typeof location !== 'string' || !location.trim()) errors.push('Valid location is required');
    if (!['Remote', 'On-site', 'Hybrid'].includes(workMode)) errors.push('Work mode must be Remote, On-site or Hybrid');
    if (description !== undefined && typeof description !== 'string') errors.push('Description must be text');

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors
        });
    }

    next();
}

// GET all internships with pagination
router.get('/', async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
        const offset = (page - 1) * limit;

        const countResult = await db.query('SELECT COUNT(*) FROM internships');
        const total = parseInt(countResult.rows[0].count, 10);

        const result = await db.query(
            'SELECT * FROM internships ORDER BY id DESC LIMIT $1 OFFSET $2',
            [limit, offset]
        );

        res.status(200).json({
            success: true,
            pagination: {
                totalRecords: total,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                limit
            },
            data: result.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to retrieve internships' });
    }
});

// GET internship by ID
router.get('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: 'Invalid internship ID' });
        }

        const result = await db.query('SELECT * FROM internships WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Internship not found' });
        }

        res.status(200).json({ success: true, data: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to retrieve internship' });
    }
});

// POST - Create internship
router.post('/', validateInternship, async (req, res) => {
    try {
        const { title, company, domain, location, workMode, description } = req.body;

        const result = await db.query(
            `INSERT INTO internships
            (title, company, domain, location, work_mode, description)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [title.trim(), company.trim(), domain.trim(), location.trim(), workMode, description || '']
        );

        res.status(201).json({
            success: true,
            message: 'Internship created successfully',
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to create internship' });
    }
});

// PUT - Update internship
router.put('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid internship ID' });
    }

    next();
}, validateInternship, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { title, company, domain, location, workMode, description } = req.body;

        const result = await db.query(
            `UPDATE internships
            SET title = $1, company = $2, domain = $3,
                location = $4, work_mode = $5, description = $6
            WHERE id = $7
            RETURNING *`,
            [title.trim(), company.trim(), domain.trim(), location.trim(), workMode, description || '', id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Internship not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Internship updated successfully',
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to update internship' });
    }
});

// DELETE - Remove internship
router.delete('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ success: false, message: 'Invalid internship ID' });
        }

        const result = await db.query(
            'DELETE FROM internships WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Internship not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Internship deleted successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to delete internship' });
    }
});

module.exports = router;