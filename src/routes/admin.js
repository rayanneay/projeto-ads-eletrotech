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

router.get('/', (req, res) => {
    if (!autenticado(req)) {
        return res.render('pages/admin-login.ejs', {
            configurado: acessoConfigurado(),
            erro: null
        })
    }

    res.render('pages/admin.ejs', {
        sanityConfigured,
        studioUrl: process.env.SANITY_STUDIO_URL || 'http://localhost:3333'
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
