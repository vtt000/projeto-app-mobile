# 📚 Documentação do Projeto - Engenharia de Software

## 🎯 Requisitos do Sistema

### Requisitos Funcionais (RFs)
- **RF01:** O sistema deve permitir o login diferenciando os perfis de Usuário (`USER`) e Administrador (`ADMIN`).
- **RF02:** O sistema deve permitir que o Administrador selecione e faça o upload de imagens enviando título e descrição.
- **RF03:** O sistema deve permitir que todos os usuários (Admin e User) visualizem a galeria de imagens cadastradas.
- **RF04:** O sistema deve permitir que o Usuário selecione uma imagem da galeria para visualizar seus detalhes ampliados.
- **RF05:** O sistema deve permitir que apenas o Administrador exclua fotos da galeria.

### Requisitos Não Funcionais (RNFs)
- **RNF01 (Segurança):** Credenciais e chaves sensíveis devem ser gerenciadas por variáveis de ambiente e protegidas contra versionamento `.gitignore`.
- **RNF02 (Usabilidade):** A interface deve ser responsiva e intuitiva no ambiente mobile via React Native / Expo Go.
- **RNF03 (Performance):** As requisições de listagem de imagens devem responder em tempo ágil via API REST.

---

## 📐 Diagramas do Sistema (Mermaid)

### 1. Diagrama Entidade-Relacionamento (DER)
```mermaid
erDiagram
    USUARIO {
        string id PK
        string email
        string role "ADMIN | USER"
    }
    POST {
        string id PK
        string title
        string description
        string name
        string url
    }
    USUARIO ||--o{ POST : "gerencia/publica"