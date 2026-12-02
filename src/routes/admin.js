import { Router } from 'express'
import { sanityConfigured } from '../sanity/content.js'
import {
    acessoConfigurado,
    autenticado,
    credenciaisValidas,
    definirSessao,
    encerrarSessao
} from '../auth/admin.js'

const router = Router()

function obterStudioUrl() {
    const valor = process.env.SANITY_STUDIO_URL?.trim()

    if (!valor) {
        return 'http://localhost:3333'
    }

    // Se a variável vier sem protocolo, acrescenta https://.
    const url = /^https?:\/\//i.test(valor) ? valor : `https://${valor}`

    try {
        const endereco = new URL(url)

        // Aceita somente endereços HTTP ou HTTPS.
        if (!['http:', 'https:'].includes(endereco.protocol)) {
            return 'http://localhost:3333'
        }

        return endereco.toString()
    } catch {
        return 'http://localhost:3333'
    }
}

router.get('/', (req, res) => {
    if (!autenticado(req)) {
        return res.render('pages/admin-login.ejs', {
            configurado: acessoConfigurado(),
            erro: null
        })
    }

    res.render('pages/admin.ejs', {
        sanityConfigured,
        studioUrl: obterStudioUrl()
    })
})

router.post('/entrar', (req, res) => {
    if (!acessoConfigurado()) {
        return res.status(503).render('pages/admin-login.ejs', {
            configurado: false,
            erro: null
        })
    }

    const { usuario, senha } = req.body

    if (!credenciaisValidas(usuario, senha)) {
        return res.status(401).render('pages/admin-login.ejs', {
            configurado: true,
            erro: 'Usuário ou senha incorretos.'
        })
    }

    definirSessao(res)
    res.redirect('/admin')
})

router.post('/sair', (req, res) => {
    encerrarSessao(res)
    res.redirect('/admin')
})

export default router
