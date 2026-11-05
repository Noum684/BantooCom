import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate-pipe';
import { TranslateService, Lang } from '../../core/i18n/translate';
import { Auth } from '../../core/services/auth';

@Component({
    selector: 'app-landing',
    imports: [CommonModule, RouterLink, RouterModule, TranslatePipe],
    templateUrl: './landing.html',
    styleUrl: './landing.css',
})
export class Landing {
    translate = inject(TranslateService);
    private auth = inject(Auth);

    /** Visiteur déjà connecté : on propose le tableau de bord au lieu de connexion / inscription. */
    loggedIn = this.auth.isLoggedIn();

    setLang(lang: Lang) {
        this.translate.setLang(lang);
    }

    features = [
        { icon: 'campaign', titleKey: 'feat.campaigns.title', descKey: 'feat.campaigns.desc' },
        { icon: 'contacts', titleKey: 'feat.contacts.title', descKey: 'feat.contacts.desc' },
        { icon: 'bar_chart', titleKey: 'feat.analytics.title', descKey: 'feat.analytics.desc' },
        { icon: 'description', titleKey: 'feat.templates.title', descKey: 'feat.templates.desc' },
        { icon: 'group', titleKey: 'feat.segmentation.title', descKey: 'feat.segmentation.desc' },
        { icon: 'security', titleKey: 'feat.security.title', descKey: 'feat.security.desc' },
    ];

    stats = [
        { value: '99.9%', label: 'Disponibilité' },
        { value: '< 3s', label: 'Livraison' },
        { value: '10M+', label: 'Messages' },
        { value: '5 000+', label: 'Utilisateurs' },
    ];

    /** Méga-menu : "Plateforme" (clés i18n) */
    platformFeatures = [
        { icon: 'campaign', titleKey: 'platform.campaigns.title', descKey: 'platform.campaigns.desc' },
        { icon: 'bolt', titleKey: 'platform.transactional.title', descKey: 'platform.transactional.desc' },
        { icon: 'contacts', titleKey: 'platform.contacts.title', descKey: 'platform.contacts.desc' },
        { icon: 'bar_chart', titleKey: 'platform.analytics.title', descKey: 'platform.analytics.desc' },
        { icon: 'group', titleKey: 'platform.segmentation.title', descKey: 'platform.segmentation.desc' },
        { icon: 'hub', titleKey: 'platform.integrations.title', descKey: 'platform.integrations.desc' },
    ];

    platformChannels = [
        { icon: 'sms', labelKey: 'channel.sms' },
        { icon: 'chat', labelKey: 'channel.whatsapp' },
        { icon: 'mail', labelKey: 'channel.email' },
        { icon: 'notifications', labelKey: 'channel.push' },
    ];

    /** Méga-menu : "Solutions" (clés i18n) */
    solutions = [
        { icon: 'storefront', titleKey: 'solutions.sme.title', descKey: 'solutions.sme.desc' },
        { icon: 'business_center', titleKey: 'solutions.enterprise.title', descKey: 'solutions.enterprise.desc' },
        { icon: 'shopping_cart', titleKey: 'solutions.ecommerce.title', descKey: 'solutions.ecommerce.desc' },
        { icon: 'code', titleKey: 'solutions.dev.title', descKey: 'solutions.dev.desc' },
    ];

    /** Méga-menu : "Ressources" (clés i18n) */
    resourceColumns = [
        {
            titleKey: 'resources.hub.title',
            items: [
                { icon: 'article', labelKey: 'resources.blog' },
                { icon: 'menu_book', labelKey: 'resources.guides' },
                { icon: 'rate_review', labelKey: 'resources.testimonials' },
                { icon: 'sms', labelKey: 'resources.templates' },
            ],
        },
        {
            titleKey: 'resources.ecosystem.title',
            items: [
                { icon: 'hub', labelKey: 'resources.integrations' },
                { icon: 'auto_awesome', labelKey: 'resources.news' },
                { icon: 'diversity_3', labelKey: 'resources.community' },
                { icon: 'handshake', labelKey: 'resources.partners' },
            ],
        },
        {
            titleKey: 'resources.support.title',
            items: [
                { icon: 'support_agent', labelKey: 'resources.help' },
                { icon: 'forum', labelKey: 'resources.contact' },
                { icon: 'code', labelKey: 'resources.api' },
                { icon: 'monitor_heart', labelKey: 'resources.status' },
            ],
        },
    ];

    testimonials = [
        { name: 'Aminata Koné', role: 'Directrice Marketing, Bamako Fashion', text: 'Bantoo nous a permis de toucher 3 000 clients en moins d\'une minute. Le taux de conversion a doublé.' },
        { name: 'Moussa Traoré', role: 'Gérant, Restaurant Le Baobab', text: 'On envoie nos menus du jour par WhatsApp chaque matin. Les réservations ont augmenté de 40%.' },
        { name: 'Fatoumata Diallo', role: 'Fondatrice, Beauté Naturelle', text: 'L\'import de contacts depuis Excel est magique. En 5 minutes, mes 1 500 clientes recevaient ma promo.' },
    ];

    steps = [
        { num: '01', title: 'Créez votre compte', desc: 'Inscription en 30 secondes, sans carte bancaire.' },
        { num: '02', title: 'Importez vos contacts', desc: 'Ajoutez vos contacts ou importez un fichier Excel/CSV.' },
        { num: '03', title: 'Lancez votre campagne', desc: 'Choisissez SMS ou WhatsApp, ciblez et envoyez en un clic.' },
    ];

    /** Tarifs */
    pricingPlans = [
        {
            name: 'Starter',
            price: 'Gratuit',
            period: '',
            desc: 'Pour tester la plateforme et démarrer vos premiers envois.',
            features: ['500 crédits SMS/mois', '1 utilisateur', 'Templates de base', 'Support par email'],
            cta: 'Commencer gratuitement',
            highlighted: false,
        },
        {
            name: 'Business',
            price: '15 000',
            period: 'FCFA / mois',
            desc: 'Pour les entreprises qui veulent automatiser leur communication.',
            features: ['10 000 crédits SMS/mois', '5 utilisateurs', 'Automatisations illimitées', 'Support prioritaire', 'Analytics avancés'],
            cta: 'Essayer 14 jours',
            highlighted: true,
        },
        {
            name: 'Enterprise',
            price: 'Sur mesure',
            period: '',
            desc: 'Pour les grands volumes et besoins spécifiques.',
            features: ['Crédits illimités', 'Utilisateurs illimités', 'Intégrations dédiées', 'Account manager dédié'],
            cta: 'Nous contacter',
            highlighted: false,
        },
    ];

    openMenu: string | null = null;

    toggleMenu(name: string) {
        this.openMenu = this.openMenu === name ? null : name;
    }

    closeMenus() {
        this.openMenu = null;
    }
}