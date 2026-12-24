const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Validate internship input
function validateInternship(req, res, next) {
    const {
        title,
        company,
        domain,
        location,
        workMode,
        description
    } = req.body || {};

    const errors = [];

    if (typeof title !== 'string' || !title.trim()) {
        errors.push('Valid title is required');
    }

    if (typeof company !== 'string' || !company.trim()) {
        errors.push('Valid company name is required');
    }

    if (typeof domain !== 'string' || !domain.trim()) {
        errors.push('Valid domain is required');
    }

    if (typeof location !== 'string' || !location.trim()) {
        errors.push('Valid location is required');
    }

    if (!['Remote', 'On-site', 'Hybrid'].includes(workMode)) {
        errors.push('Work mode must be Remote, On-site or Hybrid');
    }

    if (description !== undefined && typeof description !== 'string') {
        errors.push('Description must be text');
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors
        });
    }

    next();
}

// GET all internships with pagination
router.get('/', (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
        const offset = (page - 1) * limit;

        const total = db.prepare(
            'SELECT COUNT(*) AS count FROM internships'
        ).get().count;

        const internships = db.prepare(`
            SELECT * FROM internships
            ORDER BY id DESC
            LIMIT ? OFFSET ?
        `).all(limit, offset);

        res.status(200).json({
            success: true,
            pagination: {
                totalRecords: total,
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                limit: limit
            },
            data: internships
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve internships'
        });
    }
});

// GET internship by ID
router.get('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid internship ID'
            });
        }

        const internship = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(id);

        if (!internship) {
            return res.status(404).json({
                success: false,
                message: 'Internship not found'
            });
        }

        res.status(200).json({
            success: true,
            data: internship
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve internship'
        });
    }
});

// POST - Create internship
router.post('/', validateInternship, (req, res) => {
    try {
        const {
            title,
            company,
            domain,
            location,
            workMode,
            description
        } = req.body;

        const result = db.prepare(`
            INSERT INTO internships
            (title, company, domain, location, workMode, description)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            title.trim(),
            company.trim(),
            domain.trim(),
            location.trim(),
            workMode,
            description || ''
        );

        const newInternship = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(result.lastInsertRowid);

        res.status(201).json({
            success: true,
            message: 'Internship created successfully',
            data: newInternship
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to create internship'
        });
    }
});

// PUT - Update internship
router.put('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid internship ID'
        });
    }

    next();
}, validateInternship, (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            title,
            company,
            domain,
            location,
            workMode,
            description
        } = req.body;

        const existing = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(id);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Internship not found'
            });
        }

        db.prepare(`
            UPDATE internships
            SET title = ?, company = ?, domain = ?,
                location = ?, workMode = ?, description = ?
            WHERE id = ?
        `).run(
            title.trim(),
            company.trim(),
            domain.trim(),
            location.trim(),
            workMode,
            description || '',
            id
        );

        const updated = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(id);

        res.status(200).json({
            success: true,
            message: 'Internship updated successfully',
            data: updated
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to update internship'
        });
    }
});

// DELETE - Remove internship
router.delete('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid internship ID'
            });
        }

        const internship = db.prepare(
            'SELECT * FROM internships WHERE id = ?'
        ).get(id);

        if (!internship) {
            return res.status(404).json({
                success: false,
                message: 'Internship not found'
            });
        }

        db.prepare(
            'DELETE FROM internships WHERE id = ?'
        ).run(id);

        res.status(200).json({
            success: true,
            message: 'Internship deleted successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete internship'
        });
    }
});

module.exports = router;