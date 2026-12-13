/**
 * Настройки «Нового Оренбурга». Заполните перед публикацией.
 *
 * phoneDisplay — номер как на сайте, например «+7 353 200-00-00»
 * phoneHref — ссылка для звонка, например «tel:+73532000000»
 * email — почта в подвале
 * leadEndpoint — адрес, куда уходит POST с JSON
 *
 * Пока leadEndpoint пустой, форма не показывает успех
 * и пишет, что данные никуда не отправлены.
 *
 * Поля JSON: name, phone, consent, source, budget, rooms,
 * location, purchase, complex, page.
 * Если адрес на другом домене, сервер должен разрешить CORS.
 */
window.SITE_CONFIG = {
  phoneDisplay: "",
  phoneHref: "",
  email: "",
  leadEndpoint: ""
};
