"""Build the authored pilot corpus; validate token-to-dictionary annotations.

An annotation checks that every declared source lemma belongs to the vocabulary.
It does not replace a teacher's review of morphology, idiom or translation.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Each token is surface=source_lemma, or just surface for an uninflected word.
# Voice and non-finite derivations are permitted forms of a dictionary lemma.
ROWS = [
    ('öğretmen', 'Öğretmen=öğretmen yarın okulda=okul olacağını=olmak söyledi=söylemek.',
     'Учитель сказал, что завтра будет в школе.', 'dolaylı anlatım',
     'ol-acak-ı-nı → olacağını: будущее содержание косвенной речи; подлежащее придаточного совпадает с учителем.'),
    ('öğrenci', 'Öğrenci=öğrenci bu kitabı=kitap okuduğunu=okumak söyledi=söylemek.',
     'Ученик сказал, что прочитал эту книгу.', 'dolaylı anlatım',
     'oku-duğ-u-nu: -DIK + притяжательный показатель 3-го лица + винительный падеж.'),
    ('arkadaş', 'Arkadaşım=arkadaş bana=ben ne zaman geleceğimi=gelmek sordu=sormak.',
     'Мой друг спросил меня, когда я приду.', 'dolaylı anlatım · soru',
     'gel-eceğ-im-i: косвенный вопрос с ne zaman; лицо придаточного — я.'),
    ('komşu', 'Komşum=komşu bana=ben kapıyı=kapı açmamı=açmak söyledi=söylemek.',
     'Мой сосед велел мне открыть дверь.', 'dolaylı anlatım · emir',
     'aç-ma-m-ı: передача побуждения через -mA с притяжательным показателем и винительным падежом.'),
    ('anne', 'Annem=anne bana=ben yemek yiyip=yemek yemediğimi=yemek sordu=sormak.',
     'Мама спросила меня, поел ли я.', 'dolaylı anlatım · soru',
     'yiyip yemediğimi: косвенный вопрос «да или нет»; утвердительная форма на -(y)Ip и отрицательная на -DIK.'),
    ('baba', 'Babam=baba evde=ev kalmamı=kalmak istedi=istemek.',
     'Папа хотел, чтобы я остался дома.', 'dolaylı anlatım · istek',
     'kal-ma-m-ı istedi: желаемое действие другого лица оформлено через -mA.'),
    ('doktor', 'Doktor=doktor bana=ben daha çok su içmemi=içmek söyledi=söylemek.',
     'Врач сказал мне пить больше воды.', 'dolaylı anlatım · emir',
     'iç-me-m-i söyledi: передача рекомендации; -me здесь отглагольное имя, не отрицание.'),
    ('hasta', 'Hasta=hasta iyi olduğunu=olmak söyledi=söylemek.',
     'Больной сказал, что чувствует себя хорошо.', 'dolaylı anlatım · isim',
     'iyi olduğunu: именная часть сказуемого в косвенной речи оформляется с olmak.'),
    ('toplantı', 'Öğretmen=öğretmen toplantının=toplantı ne zaman başlayacağını=başlamak sordu=sormak.',
     'Учитель спросил, когда начнётся собрание.', 'dolaylı anlatım · soru',
     'toplantı-nın ... başlay-acağ-ı-nı: подлежащее придаточного в родительном падеже.'),
    ('başvuru', 'Arkadaşım=arkadaş başvurunun=başvuru hazır olduğunu=olmak söyledi=söylemek.',
     'Мой друг сказал, что заявление готово.', 'dolaylı anlatım · isim',
     'başvuru-nun hazır ol-duğ-u-nu: родительный падеж и притяжательный показатель согласуют придаточное.'),
    ('yıkanmak', 'Çocuk=çocuk yıkandıktan=yıkanmak sonra uyudu=uyumak.',
     'Ребёнок помылся, а затем уснул.', 'dönüşlü çatı · -DIktAn sonra',
     'yıka-n-mak: действие направлено на самого ребёнка; yıkan-dık-tan sonra — после того как помылся.'),
    ('hazırlanmak', 'Toplantı=toplantı başlamadan=başlamak önce hazırlandım=hazırlanmak.',
     'Я подготовился до начала собрания.', 'dönüşlü çatı · -mAdAn önce',
     'hazırla-n-dım: подготовился сам; başla-madan önce — до начала действия.'),
    ('çocuk', 'Çocuk=çocuk annesi=anne gelmeden=gelmek önce giyindi=giymek.',
     'Ребёнок оделся до прихода мамы.', 'dönüşlü çatı · -mAdAn önce',
     'giy-in-di: оделся сам; gel-meden önce — до прихода. Исходный словарный глагол — giymek.'),
    ('sabah', 'Her sabah yıkandıktan=yıkanmak sonra giyinirim=giymek.',
     'Каждое утро я моюсь, а затем одеваюсь.', 'dönüşlü çatı · -DIktAn sonra',
     'yıkanmak и giy-in-mek имеют возвратное значение; -(I)r передаёт привычное действие.'),
    ('kapı', 'Toplantı=toplantı başlayınca=başlamak kapı açıldı=açmak.',
     'Когда собрание началось, дверь открыли.', 'edilgen çatı · -(y)IncA',
     'aç-ıl-dı: деятель не назван; в данном контексте форма трактуется как пассив, хотя сама по себе допускает «открылась».'),
    ('mektup', 'Mektup=mektup yazıldıktan=yazmak sonra gönderildi=göndermek.',
     'После того как письмо написали, его отправили.', 'edilgen çatı · -DIktAn sonra',
     'yaz-ıl-dıktan и gönder-il-di: два пассивных действия; sonra задаёт их последовательность.'),
    ('çorba', 'Çorba=çorba pişirilirken=pişirmek sofra hazırlandı=hazırlamak.',
     'Пока варили суп, накрыли на стол.', 'edilgen çatı · -(I)rken',
     'pişir-il-ir-ken: пассив + одновременность; hazırla-n-dı — пассив при подлежащем sofra.'),
    ('yemek', 'Misafirler=misafir gelmeden=gelmek önce yemek yapıldı=yapmak.',
     'Еду приготовили до прихода гостей.', 'edilgen çatı · -mAdAn önce',
     'yap-ıl-dı: пассив; gel-meden önce — до того как пришли.'),
    ('kitap', 'Bu kitap okunmadan=okumak geri verilmez=vermek.',
     'Эту книгу не возвращают, не прочитав.', 'edilgen çatı · -mAdAn',
     'oku-n-madan: отрицательное деепричастие пассива; ver-il-mez — отрицательная форма широкого времени пассива.'),
    ('haber', 'Toplantı=toplantı biter=bitmek bitmez=bitmek bu haber verildi=vermek.',
     'Эту новость сообщили сразу после окончания собрания.', 'edilgen çatı · -Ar … -mAz',
     'biter bitmez — как только закончится/закончилось; ver-il-di — пассив.'),
    ('kırmak', 'Kırılmış=kırmak yüzüğü=yüzük görünce=görmek üzüldüm=üzülmek.',
     'Я расстроился, когда увидел сломанное кольцо.', '-mIş sıfat-fiili · -(y)IncA',
     'kır-ıl-mış yüzük: причастие описывает результат завершённого действия, а не слух о прошлом.'),
    ('pişirmek', 'Pişirilmiş=pişirmek yemek masaya=masa getirildi=getirmek.',
     'Приготовленную еду принесли на стол.', '-mIş sıfat-fiili · edilgen çatı',
     'pişir-il-miş yemek: пассивное причастие от pişirmek; getir-il-di — пассив.'),
    ('yazmak', 'Yazılmış=yazmak mektubu=mektup okumadan=okumak evden=ev çıktım=çıkmak.',
     'Я вышел из дома, не прочитав написанное письмо.', '-mIş sıfat-fiili · -mAdAn',
     'yaz-ıl-mış mektup: пассивное причастие с -mış; oku-madan — без совершения действия.'),
    ('gelmek', 'Yeni gelmiş=gelmek öğrenci öğretmenle=öğretmen konuştu=konuşmak.',
     'Только что пришедший ученик поговорил с учителем.', '-mIş sıfat-fiili',
     'gel-miş öğrenci: -miş определяет существительное öğrenci; yeni здесь означает «только что».'),
    ('okumak', 'Bu kitabı=kitap okumuş=okumak bir arkadaşım=arkadaş var.',
     'У меня есть друг, прочитавший эту книгу.', '-mIş sıfat-fiili',
     'kitabı okumuş определяет arkadaşım: завершённое действие характеризует человека.'),
    ('su', 'Akar=akmak suyun=su yanında=yan bir ev var.',
     'Рядом с проточной водой есть дом.', 'sıfat-fiil · -Ar',
     'ak-ar su — проточная вода; -ar образует определение от akmak.'),
    ('saat', 'Çalar=çalmak saat çalınca=çalmak hemen yıkandım=yıkanmak.',
     'Когда зазвонил будильник, я сразу помылся.', 'sıfat-fiil · -Ar · -(y)IncA',
     'çal-ar saat — будильник, устойчивое определение с -ar; çal-ınca — когда зазвонил.'),
    ('unutmak', 'Bu düğün unutulmaz=unutmak bir gün oldu=olmak.',
     'Эта свадьба стала незабываемым днём.', 'sıfat-fiil · -mAz',
     'unut-ul-maz bir gün: отрицательное причастие пассива определяет существительное gün.'),
    ('görmek', 'Bu şehirde=şehir görülesi=görmek çok yer var.',
     'В этом городе много мест, которые стоит увидеть.', 'sıfat-fiil · -(y)AsI',
     'gör-ül-esi yer: пассивная форма причастия со значением «достойный того, чтобы увидеть».'),
    ('başarı', 'Öğretmen=öğretmen öğrencinin=öğrenci başarısını=başarı görünce=görmek sevindi=sevinmek.',
     'Учитель обрадовался, увидев успех ученика.', 'zarf-fiil · -(y)IncA',
     'gör-ünce: момент действия служит обстоятельством к sevindi; öğrencinin başarısı — притяжательная конструкция.'),
    ('ev', 'Eve=ev geldiğim=gelmek zaman annem=anne yemek yapıyordu=yapmak.',
     'Когда я пришёл домой, мама готовила еду.', 'zaman bildiren yapılar · -DIğI zaman',
     'gel-diğ-im zaman задаёт время; yap-ıyor-du передаёт действие, продолжавшееся в тот момент.'),
    ('okul', 'Okula=okul gideceğim=gitmek sırada=sıra telefon çaldı=çalmak.',
     'Когда я собирался идти в школу, зазвонил телефон.', 'zaman bildiren yapılar · -AcAğI sırada',
     'gid-eceğ-im sırada: действие было предстоящим в момент звонка.'),
    ('otobüs', 'Otobüsü=otobüs beklediğim=beklemek sırada=sıra arkadaşımı=arkadaş gördüm=görmek.',
     'Пока я ждал автобус, я увидел своего друга.', 'zaman bildiren yapılar · -DIğI sırada',
     'bekle-diğ-im sırada: одновременность с ожиданием; otobüsü — объект beklemek в винительном падеже.'),
    ('durak', 'Otobüs=otobüs gelene=gelmek kadar durakta=durak bekledim=beklemek.',
     'Я ждал на остановке, пока не приехал автобус.', 'zarf-fiil · -(y)AnA kadar',
     'gel-ene kadar задаёт предел ожидания; отрицание русского «пока не» не переносится в турецкую форму.'),
    ('telefon', 'Telefon=telefon çalar=çalmak çalmaz=çalmak öğretmen konuşmayı=konuşmak bıraktı=bırakmak.',
     'Как только зазвонил телефон, учитель перестал говорить.', 'zarf-fiil · -Ar … -mAz',
     'çalar çalmaz — немедленная последовательность; konuşmayı bırakmak — прекратить говорить.'),
    ('ekmek', 'Ekmek=ekmek almaksızın=almak eve=ev döndüm=dönmek.',
     'Я вернулся домой, не купив хлеба.', 'zarf-fiil · -mAksIzIn',
     'al-maksızın — без совершения действия; в этом контексте almak означает «купить».'),
    ('tuz', 'Çorbayı=çorba pişirirken=pişirmek tuz koymayı=koymak unuttum=unutmak.',
     'Готовя суп, я забыл положить соль.', 'zarf-fiil · -(I)rken',
     'pişir-ir-ken: действие, на фоне которого произошло другое; koymayı — отглагольное имя в винительном падеже.'),
    ('misafir', 'Misafirler=misafir gelince=gelmek sofra hazırlandı=hazırlamak.',
     'Когда пришли гости, накрыли на стол.', 'zarf-fiil · -(y)IncA · edilgen çatı',
     'gel-ince — когда пришли; sofra hazırla-n-dı — пассив, не возвратное действие стола.'),
    ('düğün', 'Düğün=düğün boyunca herkes dans etti=etmek.',
     'На протяжении всей свадьбы все танцевали.', 'zaman bildiren yapılar · boyunca',
     'düğün boyunca обозначает весь временной промежуток события.'),
    ('sofra', 'Sofra=sofra hazırlanıncaya=hazırlamak kadar çocuklar=çocuk bekledi=beklemek.',
     'Дети ждали, пока не накрыли на стол.', 'zarf-fiil · -(y)IncAyA kadar · edilgen çatı',
     'hazırla-n-ıncaya kadar: пассивная форма с временным пределом.'),
    ('çalışmak', 'Çalıştığım=çalışmak sürece yeni şeyler=şey öğreniyorum=öğrenmek.',
     'Пока я работаю, я узнаю новое.', 'zaman bildiren yapılar · -DIğI sürece',
     'çalış-tığ-ım sürece: действие продолжается в течение периода другого действия.'),
    ('öğrenmek', 'Yeni kelimeler=kelime öğrendikçe=öğrenmek daha iyi konuşuyorum=konuşmak.',
     'По мере того как я учу новые слова, я говорю лучше.', 'zarf-fiil · -DIkçA',
     'öğren-dikçe передаёт постепенное изменение вместе с развитием другого действия.'),
    ('anlamak', 'Öğretmen=öğretmen anlattıkça=anlatmak daha iyi anladım=anlamak.',
     'По мере объяснений учителя я понимал всё лучше.', 'zarf-fiil · -DIkçA',
     'anlat-tıkça — по мере того как объяснял; более естественный русский перевод не копирует структуру дословно.'),
    ('beklemek', 'Arkadaşım=arkadaş gelinceye=gelmek kadar bekleyeceğim=beklemek.',
     'Я буду ждать, пока не придёт мой друг.', 'zarf-fiil · -(y)IncAyA kadar',
     'gel-inceye kadar: временной предел будущего ожидания.'),
    ('konuşmak', 'Öğretmen=öğretmen konuşmaksızın=konuşmak sınıftan=sınıf çıktı=çıkmak.',
     'Учитель вышел из класса, ничего не сказав.', 'zarf-fiil · -mAksIzIn',
     'konuş-maksızın — не говоря; форма не требует дополнительного отрицания.'),
    ('zaman', 'Zaman=zaman geçtikçe=geçmek bu şehri=şehir daha çok sevdim=sevmek.',
     'Со временем я всё больше полюбил этот город.', 'zarf-fiil · -DIkçA',
     'zaman geçtikçe — по мере течения времени; şehri — винительный падеж с выпадением гласной.'),
    ('gün', 'Gün=gün boyunca çalıştıktan=çalışmak sonra dinlendim=dinlenmek.',
     'Проработав весь день, я отдохнул.', 'zaman bildiren yapılar · boyunca · -DIktAn sonra',
     'gün boyunca — весь день; çalış-tıktan sonra — после работы.'),
    ('hayat', 'Hayatım=hayat boyunca bu günü=gün unutmayacağım=unutmak.',
     'Я не забуду этот день на протяжении всей своей жизни.', 'zaman bildiren yapılar · boyunca',
     'hayat-ım boyunca — в течение всей моей жизни; unut-ma-yacağ-ım — отрицательное будущее.'),
    ('izin', 'İzin=izin süresince ailemle=aile evde=ev kaldım=kalmak.',
     'Во время отпуска я оставался дома со своей семьёй.', 'zaman bildiren yapılar · süresince',
     'izin süresince задаёт продолжительность; izin в этом контексте — отпуск.'),
    ('karar', 'Karar=karar vermeden=vermek önce öğretmenimle=öğretmen konuştum=konuşmak.',
     'Прежде чем принять решение, я поговорил со своим учителем.', 'zarf-fiil · -mAdAn önce',
     'karar vermek — принять решение; ver-meden önce — до совершения действия.'),
]

def build():
    words = json.loads((ROOT / 'words.json').read_text(encoding='utf-8'))
    by_word = {w['tr']: w for w in words}
    sentences = []
    for target, annotated, ru, grammar, note in ROWS:
        tokens = []
        for token in annotated.split():
            surface, sep, lemma = token.partition('=')
            if sep:
                punctuation = ''
                while lemma and lemma[-1] in '.,!?;:':
                    punctuation = lemma[-1] + punctuation
                    lemma = lemma[:-1]
                surface += punctuation
            else:
                lemma = surface.strip('.,!?;:').replace('İ', 'i').replace('I', 'ı').lower()
            if lemma not in by_word:
                raise ValueError(f'{target}: {surface!r} has unknown lemma {lemma!r}')
            tokens.append({'text': surface, 'lemma': lemma})
        if target not in {t['lemma'] for t in tokens}:
            raise ValueError(f'Target not present: {target}')
        sentences.append({'id': by_word[target]['id'], 'target': target, 'tr': ' '.join(t['text'] for t in tokens),
                          'ru': ru, 'grammar': grammar, 'note': note, 'tokens': tokens})
    assert len(sentences) == 50 and len({s['id'] for s in sentences}) == 50
    (ROOT / 'sentences.json').write_text(json.dumps(sentences, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (ROOT / 'sentences.js').write_text('window.MOON_SENTENCES = ' + json.dumps(sentences, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'Built {len(sentences)} authored examples. All annotated source lemmas are in the dictionary.')


if __name__ == '__main__':
    if (ROOT / 'corpus' / 'pilot-sentences.json').exists():
        from build_full_corpus import main
        main()
    else:
        build()
