import { Company, User } from '../models/index.js';
import type { IUser } from '../models/index.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  companyName: string;
}

interface LoginInput {
  email: string;
  password: string;
}

function toDTO(user: IUser) {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    company: String(user.company),
  };
}

export const authService = {
  // Cria company + usuário admin. (Não existe seed; primeira conta nasce no register.)
  async register(input: RegisterInput) {
    const exists = await User.findOne({ email: input.email.toLowerCase() });
    if (exists) throw Object.assign(new Error('E-mail já cadastrado'), { statusCode: 409 });

    const company = await Company.create({ name: input.companyName });
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash: hashPassword(input.password),
      role: 'admin',
      company: company._id,
    });
    return toDTO(user);
  },

  async login(input: LoginInput) {
    // passwordHash é select:false — precisa do +passwordHash.
    const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash');
    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      throw Object.assign(new Error('Credenciais inválidas'), { statusCode: 401 });
    }
    return toDTO(user);
  },

  async me(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw Object.assign(new Error('Usuário não encontrado'), { statusCode: 404 });
    return toDTO(user);
  },
};
