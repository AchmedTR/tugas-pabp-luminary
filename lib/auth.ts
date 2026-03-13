import jwt from 'jsonwebtoken';

export function verifyAuth(request: Request) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split(' ')[1];

  try {
    const secret = process.env.JWT_SECRET || 'luminary_rahasia_uts_123';
    const decoded = jwt.verify(token, secret);
    return decoded; 
  } catch (error) {
    return null; 
  }
}