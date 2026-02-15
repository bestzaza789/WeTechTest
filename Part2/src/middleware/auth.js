import prisma from '../utils/prisma.js';

/**
 * Middleware: Simulate authentication by reading x-user-id header.
 * Attaches the user object to req.user.
 */
export async function authenticate(req, res, next) {
    try {
        const userId = req.headers['x-user-id'];

        if (!userId) {
            return res.status(401).json({ error: 'Missing x-user-id header' });
        }

        const user = await prisma.user.findUnique({
            where: { id: parseInt(userId, 10) },
        });

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(500).json({ error: 'Authentication error' });
    }
}

/**
 * Middleware: Require a specific role.
 * @param  {...string} roles - Allowed roles
 */
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
        }

        next();
    };
}
