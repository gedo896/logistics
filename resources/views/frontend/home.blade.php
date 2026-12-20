<!DOCTYPE html>

<html dir="rtl" lang="ar">
<head>
    <meta charset="utf-8"/>
    <meta content="width=device-width, initial-scale=1.0" name="viewport"/>
    <title>فتح الله إكسبريس | Fathallah Express - الشحن والتوصيل</title>
    <meta content="فتح الله إكسبريس لخدمات الشحن والتوصيل للأفراد والمتاجر الإلكترونية. تعرف على خطوات الشحن واطلب عرض سعر." name="description"/>
    <link rel="stylesheet" href="{{ asset('assets/frontend/css/flaticon.css') }}">
    <link href="{{ asset('assets/frontend/css/style.css') }}" rel="stylesheet"/>
    <style>
        :root {
            --primary-color: #0b132b;
            --secondary-color: #ff6b35;
            --accent-color: #f97316;
            --bg-dark: #f8fafc;
        }
        .feature-one__icon > span {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 50px;
            line-height: 1;
            color: inherit;
        }
    </style>
</head>

<body>
<div class="top-bar">
    <div class="container top-bar-content">
        <div class="top-bar-info">
            <div class="top-bar-item">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> <span style="direction: ltr; unicode-bidi: embed;">رقم التواصل قريبًا</span>
            </div>
            <div class="top-bar-item">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> <span>البريد الرسمي قريبًا</span>
            </div>
            <div class="top-bar-item">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> <span>مواعيد العمل قريبًا</span>
            </div>
        </div>
        <div class="top-bar-social">
            <div class="top-bar-item">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> <span>العنوان قريبًا</span>
            </div>
        </div>
    </div>
</div>

<header class="site-header">
    <div class="container">
        <nav class="navbar">
            <a class="brand-logo" href="#hero" aria-label="Fathallah Express">
                <img
                    src="{{ asset('assets/frontend/images/black-logo.png') }}"
                    alt="Fathallah Express"
                    class="brand-logo-image"
                />
            </a>
            <ul class="nav-links" id="navLinks">
                <li><a class="nav-link active" href="#hero">الرئيسية</a></li>
                <li><a class="nav-link" href="#about">عن الشركة</a></li>
                <li><a class="nav-link" href="#features">خدمات الشحن</a></li>
                <li><a class="nav-link" href="#courier-app">خطوات الشحن</a></li>
                <li><a class="nav-link" href="#tracking">تتبع الشحنات</a></li>
                <li><a class="nav-link" href="#faq">الأسئلة الشائعة</a></li>
                <li><a class="nav-link" href="#contact">تواصل معنا</a></li>
            </ul>
            <button aria-label="القائمة" class="mobile-toggle" id="mobileToggle">
                <svg fill="none" height="24" stroke="currentColor" viewbox="0 0 24 24" width="24">
                    <path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"></path>
                </svg>
            </button>
        </nav>
    </div>
</header>

<section class="hero-section" id="hero">
    <div class="container">
        <div class="hero-grid">
            <div class="hero-text-col">
                <h1 class="hero-title">شحن أسرع، توصيل أسهل، وثقة في كل خطوة.</h1>
                <p class="hero-subtitle">مع فتح الله إكسبريس، نسعى لتقديم تجربة شحن سهلة للأفراد وأصحاب المتاجر الإلكترونية، من استلام الطرد حتى وصوله إلى وجهته.</p>
                <div class="hero-cta-group">
                    <a class="btn btn-primary" href="#contact">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> <span>اشحن الآن</span>
                    </a>
                    <a class="btn btn-outline" href="#tracking">
                        <span>تتبع شحنتك</span>
                    </a>
                </div>
            </div>
            <div class="hero-courier-wrap">
                <figure class="hero-courier-figure">
                    <img src="{{ asset('assets/frontend/images/courier-hero.png') }}"
                         alt=""
                         class="hero-courier-image"
                         decoding="async"
                         fetchpriority="high"
                         height="701"
                         width="757" />
                </figure>
            </div>
        </div>
    </div>
</section>

<!-- Shipping Features Start -->
<section class="feature-one" aria-label="مميزات فتح الله إكسبريس">
    <div class="container">
        <div class="feature-one__grid">
            <article class="feature-one__single">
                <div class="feature-one__icon" aria-hidden="true">
                    <span class="icon-delivery-man-1"></span>
                </div>
                <div class="feature-one__content">
                    <h3 class="feature-one__title">شحن سهل</h3>
                    <p class="feature-one__text">اطلب شحناتك بخطوات بسيطة تناسب الأفراد وأصحاب المتاجر.</p>
                </div>
            </article>
            <article class="feature-one__single">
                <div class="feature-one__icon" aria-hidden="true">
                    <span class="icon-courier-services"></span>
                </div>
                <div class="feature-one__content">
                    <h3 class="feature-one__title">الأمان والثقة</h3>
                    <p class="feature-one__text">نهتم بطرودك خلال مراحل الاستلام والنقل والتسليم.</p>
                </div>
            </article>
            <article class="feature-one__single">
                <div class="feature-one__icon" aria-hidden="true">
                    <span class="icon-delivery-man"></span>
                </div>
                <div class="feature-one__content">
                    <h3 class="feature-one__title">توصيل سريع</h3>
                    <p class="feature-one__text">نسعى لتوصيل شحنتك في الوقت المناسب وبأفضل عناية.</p>
                </div>
            </article>
            <article class="feature-one__single">
                <div class="feature-one__icon" aria-hidden="true">
                    <span class="icon-24-hours-service"></span>
                </div>
                <div class="feature-one__content">
                    <h3 class="feature-one__title">دعم العملاء</h3>
                    <p class="feature-one__text">تواصل معنا للاستفسار عن شحناتك وخدمات التوصيل.</p>
                </div>
            </article>
        </div>
    </div>
</section>
<!-- Shipping Features End -->
<!-- About One Start -->
<section class="about-one" id="about" aria-labelledby="aboutTitle">
    <div class="container about-one__grid">
        <div class="about-one__content">
            <span class="about-one__tag"><span class="icon-truck" aria-hidden="true"></span> عن فتح الله إكسبريس</span>
            <h2 id="aboutTitle" class="about-one__title">شريكك في النجاح<br><span>لحلول الشحن والتوصيل</span></h2>
            <p class="about-one__text">في فتح الله إكسبريس نسعى لتسهيل تجربة الشحن للأفراد وأصحاب المتاجر الإلكترونية، من استلام الطرد وتجهيزه إلى توصيله لوجهته، مع الاهتمام بكل خطوة في رحلة الشحنة.</p>
            <div class="about-one__points">
                <div class="about-one__point"><div class="about-one__point-icon"><span class="icon-worldwide-shipping-1" aria-hidden="true"></span></div><div><h3>حلول شحن مرنة</h3><p>خيارات شحن تناسب احتياجات الأفراد والمتاجر.</p></div></div>
                <div class="about-one__point"><div class="about-one__point-icon"><span class="icon-24-hours-service" aria-hidden="true"></span></div><div><h3>دعم العملاء</h3><p>مساعدتك في الاستفسار عن الشحنات والخدمات.</p></div></div>
            </div>
            <ul class="about-one__checks">
                <li>العناية بالطرود</li><li>وضوح تكاليف الشحن</li><li>متابعة مراحل الشحنة</li><li>الاهتمام بمواعيد التسليم</li>
            </ul>
            <div class="about-one__actions"><a class="btn btn-primary about-one__btn" href="#features">اكتشف خدماتنا <span class="icon-right-arrow" aria-hidden="true"></span></a><a class="about-one__contact" href="#contact">تواصل معنا</a></div>
        </div>
        <div class="about-one__visual">
            <div class="about-one__img">
                <img src="{{ asset('assets/frontend/images/about-delivery.webp') }}" alt="" loading="lazy" width="1100" height="825">
            </div>
            <div class="about-one__seal" aria-hidden="true"><svg viewBox="0 0 160 160"><defs><path id="aboutSealPath" d="M80,80 m-60,0 a60,60 0 1,1 120,0 a60,60 0 1,1 -120,0"/></defs><text><textPath href="#aboutSealPath" textLength="369" lengthAdjust="spacing">FATHALLAH EXPRESS • DELIVERY • </textPath></text></svg><span class="icon-delivery-man-1"></span></div>
        </div>
    </div>
</section>
<!-- About One End -->


<section class="features-section" id="features">
    <div class="container">
        <div class="section-header">
            <span class="section-tag">خدمات الشحن</span>
            <h2 class="section-title">حلول شحن تناسب احتياجاتك</h2>
            <p class="section-desc">تعرف على خيارات الشحن المقترحة واستفسر عن توفرها وشروطها قبل إرسال طلبك.</p>
        </div>
        <div class="features-grid">
            <div class="feature-card">
                <div class="feature-icon-box">
                    <span class="icon-truck" aria-hidden="true"></span> </div>
                <h3 class="feature-card-title">الشحن الداخلي</h3>
                <p class="feature-card-desc">اسأل عن توصيل الطرود إلى وجهتك.</p>
            </div>
            <div class="feature-card">
                <div class="feature-icon-box">
                    <span class="icon-shopping-bag" aria-hidden="true"></span> </div>
                <h3 class="feature-card-title">شحن المتاجر الإلكترونية</h3>
                <p class="feature-card-desc">ناقش احتياجات توصيل طلبات متجرك.</p>
            </div>
            <div class="feature-card">
                <div class="feature-icon-box">
                    <span class="icon-payment" aria-hidden="true"></span> </div>
                <h3 class="feature-card-title">الدفع عند الاستلام</h3>
                <p class="feature-card-desc">استفسر عن إمكانية التحصيل وشروط التسوية.</p>
            </div>
            <div class="feature-card">
                <div class="feature-icon-box">
                    <span class="icon-tracking" aria-hidden="true"></span> </div>
                <h3 class="feature-card-title">تتبع الشحنات</h3>
                <p class="feature-card-desc">تابع مراحل الشحن عند تفعيل خدمة التتبع.</p>
            </div>
            <div class="feature-card">
                <div class="feature-icon-box">
                    <span class="icon-delivery-man" aria-hidden="true"></span> </div>
                <h3 class="feature-card-title">استلام الشحنات</h3>
                <p class="feature-card-desc">نسق مكان وموعد استلام الطرد.</p>
            </div><div class="feature-card">
                <div class="feature-icon-box">
                    <span class="icon-packaging" aria-hidden="true"></span> </div>
                <h3 class="feature-card-title">الاستبدال والمرتجعات</h3>
                <p class="feature-card-desc">استفسر عن خيارات وشروط إرجاع الطلبات.</p>
            </div></div>
    </div>
</section>
<section class="process-one" id="courier-app" dir="rtl">
    <div class="container">
        <div class="section-header">
            <span class="section-tag process-one__tag">كيف يتم الشحن؟</span>
            <h2 class="section-title">رحلة شحنتك في <span>خمس خطوات</span></h2>
        </div>
        <ol class="process-one__list">
            <li class="process-one__step">
                <div class="process-one__icon" aria-hidden="true">
                    <span class="icon-24-hours-service"></span>
                    <span class="process-one__count">01</span>
                </div>
                <h3 class="process-one__title">سجل شحنتك</h3>
                <p class="process-one__text">جهز بيانات المرسل والمستلم والطرد.</p>
            </li>
            <li class="process-one__step">
                <div class="process-one__icon" aria-hidden="true">
                    <span class="icon-box1"></span>
                    <span class="process-one__count">02</span>
                </div>
                <h3 class="process-one__title">استلام الشحنة</h3>
                <p class="process-one__text">نسق موعد ومكان استلام الطرد.</p>
            </li>
            <li class="process-one__step">
                <div class="process-one__icon" aria-hidden="true">
                    <span class="icon-delivery-man-1"></span>
                    <span class="process-one__count">03</span>
                </div>
                <h3 class="process-one__title">توصيل الشحنة</h3>
                <p class="process-one__text">تنتقل الشحنة إلى وجهتها وفق الخدمة المتفق عليها.</p>
            </li>
            <li class="process-one__step">
                <div class="process-one__icon" aria-hidden="true">
                    <span class="icon-tracking"></span>
                    <span class="process-one__count">04</span>
                </div>
                <h3 class="process-one__title">متابعة الشحنة</h3>
                <p class="process-one__text">تابع حالة شحنتك ومراحل وصولها عند توفر خدمة التتبع.</p>
            </li>
            <li class="process-one__step">
                <div class="process-one__icon" aria-hidden="true">
                    <span class="icon-delivery-man"></span>
                    <span class="process-one__count">05</span>
                </div>
                <h3 class="process-one__title">تأكيد التسليم</h3>
                <p class="process-one__text">تابع نتيجة التسليم والتحصيل إن كان متاحًا.</p>
            </li>
        </ol>
        <div class="process-one__action">
            <a class="btn btn-primary" href="#contact">اطلب عرض سعر</a>
        </div>
    </div>
</section>
<section class="tracking-demo-section" id="tracking">
    <div class="container">
        <div class="section-header">
            <span class="section-tag">تتبع الشحنات</span>
            <h2 class="section-title">تتبع شحنتك</h2>
            <p class="section-desc">معاينة تجريبية لشكل التتبع. أدخل FE-884920 لتجربة العرض؛ التتبع الحقيقي غير متصل بعد.</p>
        </div>
        <div class="tracking-card">
            <div class="tracking-form">
                <input aria-label="رقم التتبع" class="tracking-input" id="trackInput" autocomplete="off" spellcheck="false" placeholder="رقم التتبع التجريبي: FE-884920" type="text" value=""/>
                <button class="btn btn-primary" id="trackBtn" type="button">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> <span>تتبع الشحنة</span>
                </button>
            </div>
            <p class="form-note" id="trackMessage" role="status"></p><div hidden="" id="trackingResult">
                <div class="timeline-stepper">
                    <div class="timeline-progress-bar" id="timelineProgressBar"></div>
                    <div class="step-node completed">
                        <div class="step-circle">✓</div>
                        <div class="step-title">تم استلام الطرد</div>
                        <div class="step-time">مثال توضيحي</div>
                    </div>
                    <div class="step-node completed">
                        <div class="step-circle">✓</div>
                        <div class="step-title">فرز وتجهيز الشحنة</div>
                        <div class="step-time">مثال توضيحي</div>
                    </div>
                    <div class="step-node active">
                        <div class="step-circle">🚚</div>
                        <div class="step-title">مع المندوب للتسليم</div>
                        <div class="step-time">مثال توضيحي</div>
                    </div>
                    <div class="step-node">
                        <div class="step-circle">🏁</div>
                        <div class="step-title">تم التوصيل</div>
                        <div class="step-time">مثال توضيحي</div>
                    </div>
                </div>
                <div class="shipment-meta-card">
                    <div class="meta-field">
                        <label>رقم البوليصة:</label>
                        <span id="resCode">FE-884920</span>
                    </div>
                    <div class="meta-field">
                        <label>الحالة الحالية:</label>
                        <span id="resStatus" style="color: var(--secondary-color);">مع المندوب للتسليم الآن 🚚</span>
                    </div>
                    <div class="meta-field">
                        <label>المندوب المسؤول:</label>
                        <span id="resCourier">مندوب تجريبي</span>
                    </div>
                    <div class="meta-field">
                        <label>عنوان التسليم:</label>
                        <span id="resReceiver">عنوان تجريبي</span>
                    </div>
                    <div class="meta-field">
                        <label>مبلغ التحصيل (COD):</label>
                        <span id="resCod" style="color: #10B981;">—</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
<section class="faq-section" id="faq">
    <div class="container">
        <div class="section-header">
            <span class="section-tag">الأسئلة الشائعة</span>
            <h2 class="section-title">إجابات على كل ما يدور في ذهنك</h2>
            <p class="section-desc">إجابات مبدئية عن خطوات الشحن. تواصل معنا لتأكيد تفاصيل الخدمة.</p>
        </div>
        <div class="faq-list">
            <div class="faq-item active">
                <div class="faq-question">
                    <span>كيف أطلب شحنة؟</span>
                    <span class="faq-icon">▼</span>
                </div>
                <div class="faq-answer">
                    <p>جهز بيانات الشحنة ووجهتها ثم اطلب عرض سعر بعد إتاحة التواصل.</p>
                </div>
            </div>
            <div class="faq-item">
                <div class="faq-question">
                    <span>ما مناطق التغطية؟</span>
                    <span class="faq-icon">▼</span>
                </div>
                <div class="faq-answer">
                    <p>تحدد التغطية بحسب الوجهة والخدمة المتاحة؛ لم تنشر القائمة الرسمية بعد.</p>
                </div>
            </div>
            <div class="faq-item">
                <div class="faq-question">
                    <span>هل يوجد دفع عند الاستلام؟</span>
                    <span class="faq-icon">▼</span>
                </div>
                <div class="faq-answer">
                    <p>استفسر عن توفر التحصيل وشروطه قبل الشحن.</p>
                </div>
            </div>
            <div class="faq-item">
                <div class="faq-question">
                    <span>كيف أتتبع شحنتي؟</span>
                    <span class="faq-icon">▼</span>
                </div>
                <div class="faq-answer">
                    <p>احتفظ برقم التتبع. الأداة الحالية تجريبية حتى ربطها بنظام الشركة.</p>
                </div>
            </div>
        </div>
    </div>
</section>

<section class="contact-section" id="contact">
    <div class="container">
        <div class="contact-grid">
            <div class="contact-info-col">
                <span class="section-tag">اشحن معنا</span>
                <h2 class="section-title" style="margin-bottom: 1.25rem;">جاهز لإرسال شحنتك؟</h2>
                <p class="section-desc" style="margin-bottom: 2.5rem;">تواصل معنا للاستفسار عن الأسعار ومناطق التغطية وخدمات الشحن.</p>
                <div class="contact-info-card">
                    <div class="contact-info-item">
                        <div class="contact-info-icon">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> </div>
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-secondary);">الاتصال المباشر والدعم:</div>
                            <div style="font-weight: 700;">رقم التواصل قريبًا</div>
                        </div>
                    </div>
                    <div class="contact-info-item">
                        <div class="contact-info-icon">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> </div>
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-secondary);">البريد الإلكتروني الرسمي:</div>
                            <div style="font-weight: 700;">البريد الرسمي قريبًا</div>
                        </div>
                    </div>
                    <div class="contact-info-item">
                        <div class="contact-info-icon">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewbox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg> </div>
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-secondary);">المقر الرئيسي:</div>
                            <div style="font-weight: 700;">العنوان قريبًا</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="contact-form-col">
                <div class="contact-form-card">
                    <h3 style="font-size: 1.4rem; margin-bottom: 0.5rem;">طلب شحن وعرض سعر</h3>
                    <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 1.5rem;">
                        النموذج للمعاينة فقط؛ إرسال الطلبات غير متاح حتى ربط خدمة التواصل.
                    </p>
                    <form id="shippingRequestForm"><fieldset class="request-fields" disabled="">
                            <div class="form-group">
                                <label class="form-label">اسم المتجر / المؤسسة (اختياري)</label>
                                <input class="form-control" name="company_name" placeholder="اسم المتجر (اختياري)" type="text"/>
                            </div>
                            <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                <div>
                                    <label class="form-label">الاسم بالكامل *</label>
                                    <input class="form-control" name="contact_name" placeholder="الاسم بالكامل" required="" type="text"/>
                                </div>
                                <div>
                                    <label class="form-label">رقم الهاتف / واتساب *</label>
                                    <input class="form-control" name="phone" placeholder="01xxxxxxxxx" required="" type="tel"/>
                                </div>
                            </div>
                            <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                <div>
                                    <label class="form-label">البريد الإلكتروني</label>
                                    <input class="form-control" name="email" placeholder="name@company.com" type="email"/>
                                </div>
                                <div>
                                    <label class="form-label">عدد الشحنات المتوقع</label>
                                    <select class="form-control" name="shipment_count">
                                        <option value="1 - 10">1 - 10</option>
                                        <option value="11 - 30">11 - 30</option>
                                        <option value="31 - 100">31 - 100</option>
                                        <option value="أكثر من 100">أكثر من 100</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">تفاصيل إضافية أو استفسارات خاصة</label>
                                <textarea class="form-control" name="message" placeholder="اكتب أي متطلبات خاصة ترغب بمناقشتها معنا..."></textarea>
                            </div>
                            <button class="btn btn-primary" name="submit_demo" style="width: 100%; padding: 0.9rem;" type="submit">
                                <span>إرسال طلب الشحن (غير متاح)</span>
                            </button>
                        </fieldset></form>
                </div>
            </div>
        </div>
    </div>
</section>

<div class="gallery-lightbox" id="galleryLightbox">
    <div class="gallery-lightbox-backdrop"></div>
    <div class="gallery-lightbox-dialog">
        <button aria-label="إغلاق" class="gallery-lightbox-close" id="galleryLightboxClose" type="button">×</button>
        <div class="gallery-lightbox-header">
            <h3 id="galleryLightboxTitle">معاينة الخدمة</h3>
            <p id="galleryLightboxDesc">تفاصيل الخدمة</p>
        </div>
        <div class="gallery-lightbox-body">
            <img alt="معاينة الخدمة" id="galleryLightboxImg" src="{{ asset('assets/frontend/images/individual.svg') }}"/>
        </div>
    </div>
</div>

<footer class="site-footer">
    <div class="container">
        <div class="footer-grid">
            <div class="footer-brand">
                <div class="brand-logo footer-logo">
                    <img
                            src="{{ asset('assets/frontend/images/white-logo.png') }}"
                            alt="Fathallah Express"
                            class="brand-logo-image"
                    />
                </div>
                <p>
                    فتح الله إكسبريس — شريكك في رحلة الشحن والتوصيل للأفراد والمتاجر.
                </p>
            </div>
            <div class="footer-col">
                <h5>روابط سريعة</h5>
                <ul class="footer-links">
                    <li><a href="#hero">الرئيسية</a></li>
                    <li><a href="#features">خدمات الشحن</a></li>
                    <li><a href="#courier-app">خطوات الشحن</a></li>
                    <li><a href="#tracking">أداة التتبع</a></li>
                    <li><a href="#contact">طلب شحن</a></li>
                </ul>
            </div>
            <div class="footer-col">
                <h5>خدماتنا</h5>
                <ul class="footer-links">
                    <li><a href="#features">الشحن الداخلي</a></li>
                    <li><a href="#courier-app">استلام الشحنات</a></li>
                    <li><a href="#features">شحن المتاجر الإلكترونية</a></li>
                    <li><a href="#features">الدفع عند الاستلام</a></li>
                    <li><a href="#contact">طلب عرض سعر</a></li>
                </ul>
            </div>
            <div class="footer-col">
                <h5>تواصل معنا</h5>
                <ul class="footer-links">
                    <li>رقم التواصل قريبًا</li>
                    <li>البريد الرسمي قريبًا</li>
                    <li>العنوان قريبًا</li>
                    <li>مواعيد العمل قريبًا</li>
                </ul>
            </div>
        </div>
        <div class="footer-bottom">
            <div>
                جميع الحقوق محفوظة © 2026 لشركة <strong>فتح الله إكسبريس (Fathallah Express)</strong> للشحن والتوصيل.
            </div>
        </div>
    </div>
</footer>
<script src="{{ asset('assets/frontend/js/main.js') }}"></script>
</body>
</html>
