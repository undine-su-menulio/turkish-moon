# Первичный морфологический аудит завершённых партий

Проверка выполнена ИИ; это не сертификация преподавателем — носителем турецкого языка.

## Объём и результат

Прочитаны `AUTHORING.md` и `REVIEW.md`. Разобраны **все 323 срабатывания** из `morphology-review.json`: **278 уникальных пар «форма — заявленная лемма»**, встречающихся в **288 строках-контекстах** восьми завершённых партий. Повторные формы оценивались и в повторных контекстах, а не только по одному образцу.

**Подтверждённых неверных словоформ, подмен лемм или недопустимых лексических производных среди этих срабатываний не обнаружено. Все 323 срабатывания признаны ложными для действующего договора авторинга. TSV не изменялись.** Дополнительно просмотрены кандидаты на скрытые именные/адъективные производные в аннотациях всех восьми TSV; выявленные кандидаты оказались обычными падежными формами, прежде всего с инструментальным `-la/-le`.

| Файл | Строк в TSV | Срабатываний | Строк со срабатываниями | Исправлений |
| --- | ---: | ---: | ---: | ---: |
| `batch-01.tsv` | 135 | 25 | 21 | 0 |
| `batch-05.tsv` | 135 | 36 | 33 | 0 |
| `batch-06.tsv` | 135 | 38 | 34 | 0 |
| `batch-09.tsv` | 135 | 30 | 28 | 0 |
| `batch-10.tsv` | 135 | 42 | 37 | 0 |
| `batch-14.tsv` | 135 | 44 | 36 | 0 |
| `batch-15.tsv` | 135 | 52 | 49 | 0 |
| `batch-17.tsv` | 135 | 56 | 50 | 0 |
| **Всего** | **1080** | **323** | **288** | **0** |

Это целевой разбор морфологических предупреждений, а не заявление о новой полной педагогической проверке всех 1080 переводов и наборов дистракторов.

## Причины ложных срабатываний

Группы ниже описательные: причины могут пересекаться. У 91 срабатывания список анализов вообще пуст; у остальных 232 анализатор возвращает другую, обычно более раннюю, основу.

### 1. Словарный залоговый глагол вместо первичной основы

Корректны `açılır/açılmaz/açılınca/açılacağını/açılana/açılmış = açılmak`, формы `kırılmak`, `kesilmek`, `anlaşılmak`, `anlatılmak`, `artırılmak`, `dilimlenmek`, `dizilmek`, `doğranmak`, `dolaşılmak`, `dökülmek`, `düşünülmek`, `edilmek`, `engellenmek`, `etkilenmek`, `geçilmek`, `geliştirilmek`, `işlenmek`, `işletilmek`, `karşılaştırılmak`, `kavrulmak`, `keşfedilmek`, `korunmak`, `sağlanmak`, `unutulmak`, `sanılmak`, `sayılmak`, `sevilmek`, `sorulmak`, `soyulmak`, `sürdürülmek`, `tanınmak`, `verilmek`, `vurgulanmak`, `yakalanmak`, `yapılmak`, `yarılmak`, `yaşanmak`, `yazılmak`, `yırtılmak`.

Аналогично `hazırlanırsan/hazırlanıncaya/hazırlanırken/hazırlanmamı/hazırlandık = hazırlanmak`, `yoruluyor/yorulunca/yorulmuştu = yorulmak`, `beslenmenin = beslenmek`, `toplandık/toplandı = toplanmak`, формы `tamamlanmak`, `zorlanmak`. Наличие в разборе `hazır`, `hazırlamak`, `yormak`, `beslemek`, `top` или `tamamlamak` не отменяет заявленной словарной леммы. Лексическое значение и роль формы проверены по предложению.

### 2. Каузативы и другие словарные производные глаголы

Корректны `affettirdi = affettirmek`, формы `yaklaştırmak`, `değiştirmek`, `döndürmek`, `dönüştürmek`, `oluşturmak`, `eşleştirmek`, `ettirmek`, `gençleştirmek`, `işletmek`, `güçlendirmek`, `kısaltmak`, `sürdürmek`, `hatırlatmak`, `körleştirmek`, `yerleştirmek`, `şımartmak`, `tanıştırmak`, `tanıtmak`, `yetiştirmek`, `yakınlaştırmak`, `yalnızlaştırmak`, `uzaklaştırmak`, `yansıtmak`, `yaptırmak`. Первичные основы `affetmek`, `değişmek`, `dönmek`, `oluşmak`, `işlemek`, `kısalmak`, `sürmek`, `tanımak`, `yetişmek` и т. п. не являются основанием для замены правильной словарной аннотации.

`olgunlaşmış = olgunlaşmak`, `katılaştığı = katılaşmak`, `kentleştikçe = kentleşmek`, `körleştikçe = körleşmek`, `yabancılaşıyor = yabancılaşmak`, `yakınlaştı = yakınlaşmak`, `zorlaşıyor = zorlaşmak` также имеют собственные разрешённые леммы. Здесь нет маскировки лексического производного под исходное прилагательное.

### 3. Разрешённое образование залога от заявленного глагола

`düşürdüm = düşmek` — разрешённый каузатив; `giyinip/giyindi/giyindikten/giyinir = giymek` — разрешённое возвратное образование. Существование отдельной леммы `giyinmek` не делает такое использование залога недопустимым по `AUTHORING.md`.

Тот же принцип применим к `hazırlandı/hazırlanırız = hazırlamak`, `açılabildiği = açmak`, `kapatıldı/kapatılınca/kapatılamaz/kapatılmış = kapatmak`, `bağırılmıyor = bağırmak`, `kurulduktan = kurmak`, `yapılana = yapmak`, `yazılan = yazmak`, `incelenmeden = incelemek`, `ertelendiğini/ertelenmiş = ertelemek`, `götürüldü = götürmek`. В контексте залог и значение правильны.

Отдельный случай `kondu = koymak`: нормативный пассив с основой `kon-`; это не ошибочно образованный глагол и не обязательная замена на другое действие.

### 4. Именные и адъективные словарные производные

Правильные словарные леммы уже указаны у `çalışmanın/çalışmalarımı/çalışmaya/çalışmaları = çalışma`, форм `tartışma`, `konuşma`, `gelişme`, а также у `gençliğinden = gençlik`, `yorgunluğumu = yorgunluk`, `arkadaşlığımız = arkadaşlık`, `eksikliği = eksiklik`, `iyiliği = iyilik`, `alışkanlıktan = alışkanlık`, `sakatlığı = sakatlık`, `yakınlığı = yakınlık`, `yardımseverliği = yardımseverlik`, `yaşlılığında = yaşlılık`, `taşımacılığı = taşımacılık`.

Сохраняются `anneciğim = annecik`, `dileyişi = dileyiş`, `gelişi = geliş`, `işleyişini = işleyiş`, `yapılışını = yapılış`, `yaratılışı = yaratılış`, `yaşayışını = yaşayış`, формы `görevli`, `dinleyici`, `konuşmacı`, `yönetici`, `izleyici`, `yaşlı`, `kararlı`. Анализ через `anne`, `dilemek`, `gelmek`, `işlemek`, `yaratmak`, `yaşamak`, `görev`, `dinlemek`, `konuşmak`, `yönetmek`, `yaş`, `karar` не означает отсутствия заявленного производного в словаре. Запрещённых замен типа «слушатель = слушать» здесь нет.

### 5. Пропущенные анализатором грамматические формы

Корректны семь уникальных форм на `-mAksIzIn`, давших восемь предупреждений: `doldurmaksızın`, `değiştirmeksizin`, `sormaksızın`, `durmaksızın` (дважды), `görmeksizin`, `okumaksızın`, `olmaksızın`. Нулевой анализ или возврат более ранней основы не делает этот деепричастный суффикс неправильным.

`görülesi = görmek` — допустимое пассивное причастное образование `gör-ül-esi`, а не отсутствующее в словаре случайное прилагательное. Рассмотрены все его контексты (`doğa`, `eski`, `kasaba`, `kent`, `saray`, `tatil`).

Обычные причастия, деепричастия, отрицание возможности, долженствование и личные формы также дают пустые или нерелевантные анализы: например, `isteyen`, `istendi`, `arayınca`, `arayıp`, `düşünmeliyiz`, `düşünüyorum`, `okumalısınız`, `yürüyemiyorum`, `çıkamadılar`, `beklerken`, `kalan`, `koyarsan`, `bulamayınca`, `başlayamayacağız`, `yapacağımı`, `söyleyeceğini`, `olacağız`. Суффиксы и согласование этих предупреждений корректны; омонимы `is`, `yazar`, `koyar`, `Kalan`, `Beklerken`, `bakan`, `çıkacak` не опровергают контекстный глагольный разбор.

### 6. Падежи, именное сказуемое, частица и нормализация

- `akılla = akıl`, `edeple = edep` — правильные инструментальные формы; выпадение гласной из других падежей нельзя механически переносить сюда.
- `arayışından = arayış` — обычная падежная форма существительного.
- `üzerlerine/üzerlerini = üzeri` — словарная аннотация пространственного имени, а не ошибка из-за предлагаемого анализатором `üzer`.
- `zorundayız = zorunda`, `kararlıydı = kararlı` — правильные личная и прошедшая формы именного сказуемого.
- `mu/musun/mı/mısın = mi` — гармонические варианты вопросительной частицы с личными окончаниями, а не отдельные обязательные леммы.
- `dedemlerin = dede` — ассоциативное множественное «дед и его домашние» с притяжательным и родительным показателями; анализаторное `dedemler` не требует вычёркивания формы.
- В JSON указано `ekitabı`, но в `batch-06.tsv` действительно написано **`e-kitabı=e-kitap`**. Это артефакт нормализации входа анализатора, не орфографическая ошибка TSV; дефис сохранён.

## Проверка и ограничения

`python tools/check_corpus_batch.py corpus/batch-NN.tsv` выполнен для всех восьми файлов. **8/8: `coverage and vocabulary annotations OK`**, по 135 целей в каждом, суммарно 1080. Эта проверка подтверждает структуру, покрытие и наличие аннотированных лемм, но сама по себе не доказывает морфологическую правильность: вывод о ложных срабатываниях сделан после контекстного разбора.

Реальных исправлений по результатам данного аудита нет; нерешённых морфологических замечаний среди 323 предупреждений нет. `morphology-review.json`, кэш, остальные партии и общие скрипты не изменялись. Единственный созданный файл — этот отчёт.
