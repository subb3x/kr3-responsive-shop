import { usePageMeta } from '../hooks/usePageMeta.js'
import { visitAlt } from '../data/imageAlts.js'
import { asset } from '../utils.js'

const address = 'Москва, посёлок Коммунарка, ул. Александры Монаховой, 85к1'
const routeUrl = `https://yandex.ru/maps/?rtext=~${encodeURIComponent(address)}&rtt=pd`
const mapUrl = `https://yandex.ru/map-widget/v1/?mode=search&text=${encodeURIComponent(address)}&z=17`

export default function Contacts() {
  usePageMeta(
    'Контакты',
    'Контакты магазина настольных игр TableWorld: Москва, Коммунарка, ул. Александры Монаховой, 85к1, метро «Потапово». Телефон +7 (913) 790-03-19, работаем с 09:00 до 21:00.',
  )

  return (
    <>
      <section className="wrap section" id="contacts">
        <div className="section-heading"><div><p className="eyebrow">Как добраться</p><h1>Контакты</h1></div></div>
        <div className="split contact-overview">
          <div className="panel contact-panel">
            <h2>Адрес и связь</h2>
            <dl>
              <dt>Адрес</dt><dd>{address}</dd>
              <dt>Ориентир</dt><dd>ЖК «Бунинские луга», метро «Потапово»</dd>
              <dt>Телефон магазина</dt><dd><a href="tel:+79137900319">+7 (913) 790-03-19</a></dd>
              <dt>Часы работы</dt><dd>09:00–21:00</dd>
              <dt>E-mail</dt><dd><a href="mailto:subb3x@gmail.com">subb3x@gmail.com</a></dd>
            </dl>
            <div className="social-links" role="group" aria-label="Социальные сети">
              <a className="social-link" href="https://t.me/suptrix">Telegram</a>
              <a className="social-link" href="https://vk.ru/id365700185">VK</a>
            </div>
            <a className="button" href={routeUrl}>Построить маршрут</a>
          </div>
          <img className="feature-photo" src={asset('images/visit.webp')} alt={visitAlt} width="960" height="623" />
        </div>
      </section>
      <section className="band contact-map">
        <div className="wrap section">
          <div className="section-heading"><h2>Магазин на карте</h2></div>
          <iframe className="map" title="Карта: улица Александры Монаховой, 85к1" src={mapUrl} loading="lazy" allowFullScreen />
        </div>
      </section>
    </>
  )
}
