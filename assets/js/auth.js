// SISMAC - Sistema de Autenticação
// Protótipo - Autenticação Simulada com LocalStorage

console.log('🔐 Sistema de Autenticação SISMAC carregado');

// Usuários de demonstração
const DEMO_USERS = {
    'admin': {
        senha: 'admin123',
        nome: 'Administrador do Sistema',
        tipo: 'admin',
        cpf: '000.000.000-00',
        email: 'admin@sismac.gov.br',
        permissoes: ['dashboard', 'licencas', 'fiscalizacao', 'relatorios', 'usuarios', 'configuracoes']
    },
    'tecnico': {
        senha: 'tecnico123',
        nome: 'Técnico Ambiental',
        tipo: 'tecnico',
        cpf: '111.111.111-11',
        email: 'tecnico@sismac.gov.br',
        permissoes: ['dashboard', 'licencas', 'fiscalizacao', 'relatorios']
    },
    'cidadao': {
        senha: 'cidadao123',
        nome: 'João da Silva',
        tipo: 'cidadao',
        cpf: '222.222.222-22',
        email: 'joao@email.com',
        permissoes: ['dashboard', 'processos', 'licencas']
    },
    'empresa': {
        senha: 'empresa123',
        nome: 'Empresa Exemplo LTDA',
        tipo: 'empresa',
        cnpj: '00.000.000/0001-00',
        email: 'contato@empresa.com',
        permissoes: ['dashboard', 'licencas', 'cmapd', 'documentos']
    }
};

// Classe de Autenticação
class SismacAuth {
    constructor() {
        this.storageKey = 'sismac_auth';
        this.init();
    }

    init() {
        // Verificar se há sessão ativa
        const session = this.getSession();
        if (session && this.isSessionValid(session)) {
            console.log('✓ Sessão ativa encontrada:', session.usuario.nome);
        }
    }

    // Login
    login(usuario, senha, lembrar = false) {
        console.log('🔑 Tentando login:', usuario);

        // Verificar credenciais
        const user = DEMO_USERS[usuario.toLowerCase()];

        if (!user) {
            return {
                sucesso: false,
                mensagem: 'Usuário não encontrado'
            };
        }

        if (user.senha !== senha) {
            return {
                sucesso: false,
                mensagem: 'Senha incorreta'
            };
        }

        // Criar sessão
        const session = {
            usuario: {
                login: usuario.toLowerCase(),
                nome: user.nome,
                tipo: user.tipo,
                cpf: user.cpf || user.cnpj,
                email: user.email,
                permissoes: user.permissoes
            },
            dataLogin: new Date().toISOString(),
            expiraEm: this.getExpirationDate(lembrar),
            lembrar: lembrar
        };

        // Salvar sessão
        localStorage.setItem(this.storageKey, JSON.stringify(session));

        console.log('✓ Login realizado com sucesso');

        return {
            sucesso: true,
            mensagem: 'Login realizado com sucesso',
            usuario: session.usuario,
            redirecionarPara: 'dashboard.html'
        };
    }

    // Login via Gov.br (simulado)
    loginGovBr() {
        console.log('🔑 Login via Gov.br (simulado)');

        // Simular usuário Gov.br
        const session = {
            usuario: {
                login: 'govbr_user',
                nome: 'Usuário Gov.br',
                tipo: 'cidadao',
                cpf: '333.333.333-33',
                email: 'usuario@gov.br',
                permissoes: ['dashboard', 'processos', 'licencas'],
                authMethod: 'govbr'
            },
            dataLogin: new Date().toISOString(),
            expiraEm: this.getExpirationDate(true),
            lembrar: true
        };

        localStorage.setItem(this.storageKey, JSON.stringify(session));

        return {
            sucesso: true,
            mensagem: 'Login Gov.br realizado com sucesso',
            usuario: session.usuario,
            redirecionarPara: 'dashboard.html'
        };
    }

    // Logout
    logout() {
        console.log('🚪 Realizando logout');
        localStorage.removeItem(this.storageKey);
        window.location.href = 'index.html';
    }

    // Obter sessão
    getSession() {
        const sessionData = localStorage.getItem(this.storageKey);
        if (!sessionData) return null;

        try {
            return JSON.parse(sessionData);
        } catch (e) {
            console.error('Erro ao ler sessão:', e);
            return null;
        }
    }

    // Verificar se sessão está válida
    isSessionValid(session) {
        if (!session || !session.expiraEm) return false;

        const agora = new Date();
        const expiracao = new Date(session.expiraEm);

        return agora < expiracao;
    }

    // Verificar se está autenticado
    isAuthenticated() {
        const session = this.getSession();
        return session && this.isSessionValid(session);
    }

    // Obter usuário atual
    getCurrentUser() {
        const session = this.getSession();
        if (!session || !this.isSessionValid(session)) {
            return null;
        }
        return session.usuario;
    }

    // Verificar permissão
    hasPermission(permissao) {
        const user = this.getCurrentUser();
        if (!user) return false;

        return user.permissoes.includes(permissao);
    }

    // Proteger página (redireciona para login se não autenticado)
    requireAuth() {
        if (!this.isAuthenticated()) {
            console.warn('⚠️ Acesso não autorizado - redirecionando para login');
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }

    // Calcular data de expiração
    getExpirationDate(lembrar) {
        const agora = new Date();
        if (lembrar) {
            // 30 dias se marcou "lembrar-me"
            agora.setDate(agora.getDate() + 30);
        } else {
            // 8 horas se não marcou
            agora.setHours(agora.getHours() + 8);
        }
        return agora.toISOString();
    }

    // Formatar tempo de sessão
    getSessionTime() {
        const session = this.getSession();
        if (!session) return null;

        const login = new Date(session.dataLogin);
        const agora = new Date();
        const diff = agora - login;

        const horas = Math.floor(diff / 3600000);
        const minutos = Math.floor((diff % 3600000) / 60000);

        return `${horas}h ${minutos}min`;
    }
}

// Exportar instância global
window.sismacAuth = new SismacAuth();

// Função helper para mostrar info do usuário no navbar
function atualizarInfoUsuario() {
    const user = window.sismacAuth.getCurrentUser();
    if (!user) return;

    // Atualizar nome do usuário em elementos com classe .user-name
    document.querySelectorAll('.user-name').forEach(el => {
        el.textContent = user.nome;
    });

    // Atualizar tipo de usuário
    document.querySelectorAll('.user-type').forEach(el => {
        const tipoNome = {
            'admin': 'Administrador',
            'tecnico': 'Técnico',
            'cidadao': 'Cidadão',
            'empresa': 'Empresa'
        };
        el.textContent = tipoNome[user.tipo] || user.tipo;
    });

    // Atualizar email
    document.querySelectorAll('.user-email').forEach(el => {
        el.textContent = user.email;
    });
}

// Executar ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
    atualizarInfoUsuario();
});

console.log('✓ Sistema de autenticação pronto');
console.log('📝 Usuários de demonstração:');
console.log('   - admin / admin123 (Administrador)');
console.log('   - tecnico / tecnico123 (Técnico)');
console.log('   - cidadao / cidadao123 (Cidadão)');
console.log('   - empresa / empresa123 (Empresa)');
