const { sql } = require('../config/db');
const { createNotification } = require('../utils/notificationHelper');

// =====================================
// SUBMIT PROPOSAL
// =====================================

const submitProposal = async (req, res) => {
    try {
        const freelancerId = req.user.userId;
        const projectId = Number(req.params.projectId);

        const {
            cover_letter,
            bid_amount,
            estimated_days
        } = req.body;

        if (
            !Number.isInteger(projectId) ||
            projectId <= 0 ||
            !cover_letter ||
            !bid_amount ||
            !estimated_days
        ) {
            return res.status(400).json({
                message: 'Please provide all proposal details.'
            });
        }

        if (
            Number(bid_amount) <= 0 ||
            Number(estimated_days) <= 0
        ) {
            return res.status(400).json({
                message: 'Bid amount and estimated days must be positive.'
            });
        }

        const request = new sql.Request();

        request.input('projectId', sql.Int, projectId);
        request.input('freelancerId', sql.Int, freelancerId);
        request.input('coverLetter', sql.VarChar(sql.MAX), cover_letter);
        request.input('bidAmount', sql.Decimal(10, 2), bid_amount);
        request.input('estimatedDays', sql.SmallInt, estimated_days);

        await request.query(`
            INSERT INTO dbo.proposal
            (
                project_id,
                freelancer_id,
                cover_letter,
                bid_amount,
                estimated_days,
                status,
                submitted_at
            )
            VALUES
            (
                @projectId,
                @freelancerId,
                @coverLetter,
                @bidAmount,
                @estimatedDays,
                'SUBMITTED',
                GETDATE()
            );
        `);

        return res.status(201).json({
            message: 'Proposal submitted successfully!'
        });

    } catch (error) {
        console.error('Submit proposal error:', error);

        return res.status(500).json({
            message: 'Failed to submit proposal.'
        });
    }
};


// =====================================
// GET PROJECT PROPOSALS (CLIENT)
// =====================================

const getProjectProposals = async (req, res) => {
    try {
        const clientId = req.user.userId;
        const projectId = Number(req.params.projectId);

        if (req.user.role !== 'client') {
            return res.status(403).json({
                message: 'Only clients can view project proposals.'
            });
        }

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                message: 'Invalid project ID.'
            });
        }

        const request = new sql.Request();

        request.input('projectId', sql.Int, projectId);
        request.input('clientId', sql.Int, clientId);

        const result = await request.query(`
            SELECT
                p.proposal_id,
                p.project_id,
                p.freelancer_id,
                p.cover_letter,
                p.bid_amount,
                p.estimated_days,
                p.status,
                p.submitted_at,
                f.full_name AS freelancer_name
            FROM dbo.proposal p
            INNER JOIN dbo.project pr
                ON p.project_id = pr.project_id
            INNER JOIN dbo.freelancer f
                ON p.freelancer_id = f.freelancer_id
            WHERE p.project_id = @projectId
              AND pr.client_id = @clientId
            ORDER BY p.submitted_at DESC;
        `);

        return res.status(200).json({
            message: 'Project proposals retrieved successfully!',
            total: result.recordset.length,
            proposals: result.recordset
        });

    } catch (error) {
        console.error('Get project proposals error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve project proposals.'
        });
    }
};


// =====================================
// GET FREELANCER'S OWN PROPOSALS
// =====================================

const getFreelancerProposals = async (req, res) => {
    try {
        const freelancerId = req.user.userId;

        if (req.user.role !== 'freelancer') {
            return res.status(403).json({
                message: 'Only freelancers can view their proposals.'
            });
        }

        const request = new sql.Request();

        request.input('freelancerId', sql.Int, freelancerId);

        const result = await request.query(`
            SELECT
                p.proposal_id,
                p.project_id,
                p.cover_letter,
                p.bid_amount,
                p.estimated_days,
                p.status,
                p.submitted_at,
                pr.title AS project_title
            FROM dbo.proposal p
            INNER JOIN dbo.project pr
                ON p.project_id = pr.project_id
            WHERE p.freelancer_id = @freelancerId
            ORDER BY p.submitted_at DESC;
        `);

        return res.status(200).json({
            message: 'Freelancer proposals retrieved successfully!',
            total: result.recordset.length,
            proposals: result.recordset
        });

    } catch (error) {
        console.error('Get freelancer proposals error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve freelancer proposals.'
        });
    }
};


// =====================================
// REJECT PROPOSAL (CLIENT)
// =====================================

const rejectProposal = async (req, res) => {
    try {
        const clientId = req.user.userId;
        const proposalId = Number(req.params.proposalId);

        if (req.user.role !== 'client') {
            return res.status(403).json({
                message: 'Only clients can reject proposals.'
            });
        }

        if (!Number.isInteger(proposalId) || proposalId <= 0) {
            return res.status(400).json({
                message: 'Invalid proposal ID.'
            });
        }

        const request = new sql.Request();

        request.input('proposalId', sql.Int, proposalId);
        request.input('clientId', sql.Int, clientId);

        const result = await request.query(`
            UPDATE p
            SET p.status = 'REJECTED'
            OUTPUT INSERTED.freelancer_id AS freelancer_id
            FROM dbo.proposal p
            INNER JOIN dbo.project pr
                ON p.project_id = pr.project_id
            WHERE p.proposal_id = @proposalId
              AND pr.client_id = @clientId
              AND p.status = 'SUBMITTED'
              AND pr.status = 'OPEN';
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                message: 'Proposal not found or cannot be rejected.'
            });
        }

        // Notify the freelancer
        await createNotification({
            userId: result.recordset[0].freelancer_id,
            userRole: 'freelancer',
            title: 'Proposal Rejected',
            message: 'Your proposal was rejected by the client.',
            notificationType: 'PROPOSAL_REJECTED',
            relatedId: proposalId
        });

        return res.status(200).json({
            message: 'Proposal rejected successfully!'
        });

    } catch (error) {
        console.error('Reject proposal error:', error);

        return res.status(500).json({
            message: 'Failed to reject proposal.'
        });
    }
};


// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    submitProposal,
    getProjectProposals,
    getFreelancerProposals,
    rejectProposal
};