import crypto from 'crypto'

const COOKIE = 'admin_sess'
const VALIDADE = 60 * 60 * 24 * 7

function segredo() {
    return process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || ''
}

function igual(a, b) {
    const ha = crypto.createHash('sha256').update(String(a)).digest()
    const hb = crypto.createHash('sha256').update(String(b)).digest()
    return crypto.timingSafeEqual(ha, hb)
}

function assinar(valor) {
    const mac = crypto.createHmac('sha256', segredo()).update(valor).digest('hex')
    return `${valor}.${mac}`
}

function lerCookie(req, nome) {
    const header = req.headers.cookie || ''

    for (const parte of header.split(';')) {
        const [chave, ...resto] = parte.trim().split('=')
        if (chave === nome) return decodeURIComponent(resto.join('='))
    }

    return ''
}

export function acessoConfigurado() {
    return Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD && segredo())
}

export function autenticado(req) {
    if (!acessoConfigurado()) return false

    const token = lerCookie(req, COOKIE)
    const ponto = token.lastIndexOf('.')
    if (ponto < 1) return false

    const valor = token.slice(0, ponto)
    const mac = token.slice(ponto + 1)
    const esperado = crypto.createHmac('sha256', segredo()).update(valor).digest('hex')

    if (valor !== 'ok' || mac.length !== esperado.length) return false
    return crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(esperado))
}

export function credenciaisValidas(usuario, senha) {
    if (!acessoConfigurado()) return false
    return igual(usuario || '', process.env.ADMIN_USER) && igual(senha || '', process.env.ADMIN_PASSWORD)
}

export function definirSessao(res) {
    const seguro = process.env.NODE_ENV === 'production' ? '; Secure' : ''
    res.setHeader(
        'Set-Cookie',
        `${COOKIE}=${assinar('ok')}; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=${VALIDADE}${seguro}`
    )
}

export function encerrarSessao(res) {
    res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=0`)
}
