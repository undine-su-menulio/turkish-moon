"""Append authored bilingual examples to matching vocabulary rows; keep a backup."""
import json
import shutil
from datetime import datetime
from pathlib import Path

import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / 'B2_1 Лексика.xlsx'
HEADERS = ['Предложение на турецком', 'Перевод предложения на русский', 'Грамматика предложения', 'Разбор предложения']


def main():
    examples = json.loads((ROOT / 'sentences.json').read_text(encoding='utf-8'))
    workbook = openpyxl.load_workbook(SOURCE)
    sheet = workbook['Лексика']
    rows = {str(sheet.cell(row, 1).value).strip(): row for row in range(2, sheet.max_row + 1)}
    assert len(examples) == len(rows) and {e['target'] for e in examples} == set(rows)
    backup = SOURCE.with_name(f'{SOURCE.stem} — до предложений {datetime.now():%Y%m%d-%H%M%S-%f}.xlsx')
    shutil.copy2(SOURCE, backup)
    headers = {cell.value: cell.column for cell in sheet[1]}
    columns = []
    for header in HEADERS:
        col = headers.get(header, sheet.max_column + 1)
        columns.append(col)
        cell = sheet.cell(1, col, header)
        cell.font = Font(name='Comfortaa', bold=True, color='FFFFFF')
        cell.fill = PatternFill('solid', fgColor='087F80')
        cell.alignment = Alignment(wrap_text=True, vertical='center')
        sheet.column_dimensions[get_column_letter(col)].width = 65
    for example in examples:
        row = rows[example['target']]
        for col, key in zip(columns, ['tr', 'ru', 'grammar', 'note']):
            cell = sheet.cell(row, col)
            # Do not silently replace examples someone has edited in Excel.
            if cell.value not in (None, '', example[key]):
                raise ValueError(f'Existing user content: row {row}, column {col}; original file unchanged')
            cell.value = example[key]
            cell.alignment = Alignment(wrap_text=True, vertical='top')
            cell.font = Font(name='Comfortaa', size=11)
        sheet.row_dimensions[row].height = max(sheet.row_dimensions[row].height or 15, 90)
    sheet.auto_filter.ref = f'A1:{get_column_letter(sheet.max_column)}{sheet.max_row}'
    info = workbook['О словаре']
    pilot_description = '50 авторских примеров, не цитаты из учебника. Остальные строки пока без предложений. Грамматика: темы 1–4 плюс запрошенные упражнения на возвратный и страдательный залоги. Все исходные леммы проверены по словарю; словоизменение и образование залогов разрешены. Переводы — образцы для самопроверки, не единственно допустимые ответы.'
    for cells in info.iter_rows():
        if cells[0].value == 'Учебные предложения — пробная партия' and cells[1].value == pilot_description:
            cells[1].value = 'Первоначальные 50 примеров сохранены без изменений и включены в полный корпус. Текущее покрытие указано в строке «Учебные предложения — полный корпус».'
    marker = 'Учебные предложения — полный корпус'
    if not any(row[0] == marker for row in info.iter_rows(values_only=True)):
        info.append([marker, f'{len(examples)} авторских примеров, по одному на каждое слово; не цитаты из учебника. Корпус подготовлен с помощью ИИ, без независимой экспертной проверки носителем языка. Грамматика: темы 1–4 плюс запрошенные упражнения на возвратный и страдательный залоги. Проверены покрытие и объявленные исходные леммы по словарю; словоизменение и образование залогов разрешены. Переводы — образцы для самопроверки, не единственно допустимые ответы.'])
    temp = SOURCE.with_name(SOURCE.stem + ' — обновление.tmp.xlsx')
    workbook.save(temp)
    check = openpyxl.load_workbook(temp, read_only=True, data_only=True)
    verified_rows = list(check['Лексика'].values)
    assert len(verified_rows) == len(rows) + 1
    for example in examples:
        for col, key in zip(columns, ['tr', 'ru', 'grammar', 'note']):
            assert verified_rows[rows[example['target']] - 1][col - 1] == example[key]
    check.close()
    temp.replace(SOURCE)
    print(f'Updated {len(examples)} vocabulary rows. Original backed up: {backup.name}')


if __name__ == '__main__':
    main()
