import Papa from 'papaparse';

export type Category = 'Hatchbacks-G' | 'Other Vehicles' | 'Sedan-Cho' | 'SUV-M' | string;
export type Country = 'Hong Kong' | 'Indonesia' | 'Malaysia' | 'Philippines' | 'Singapore' | 'South Korea' | 'Taiwan' | 'Thailand' | 'Vietnam' | string;

export interface DataRow {
  country: Country;
  category: Category;
  year2024: {
    nomActual: number;
    crystalForecast: number;
    evoForecast: number;
  };
  year2025: {
    nomActual: number;
    crystalForecast: number;
    evoForecast: number;
  };
}

export const COUNTRIES: Country[] = ['Hong Kong', 'Indonesia', 'Malaysia', 'Philippines', 'Singapore', 'South Korea', 'Taiwan', 'Thailand', 'Vietnam'];
export const CATEGORIES: Category[] = ['Hatchbacks-G', 'Other Vehicles', 'Sedan-Cho', 'SUV-M'];

export type Year = '2024' | '2025';

export function parseCSV(csvText: string): DataRow[] {
  const parsed = Papa.parse<string[]>(csvText, {
    skipEmptyLines: true,
  });

  const rows = parsed.data;
  const data: DataRow[] = [];

  let startReading = false;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    
    // Skip the first row (header) and start reading from the row containing "Hong Kong"
    if (!startReading) {
      if (row[0] && row[0].includes('Hong Kong')) {
        startReading = true;
      } else {
        continue;
      }
    }

    if (row.length >= 8) {
      const parseNum = (val: string) => {
        const num = parseFloat(val.replace(/,/g, ''));
        return isNaN(num) ? 0 : num;
      };

      data.push({
        country: row[0].trim(),
        category: row[1].trim(),
        year2024: {
          nomActual: parseNum(row[2]),
          crystalForecast: parseNum(row[3]),
          evoForecast: parseNum(row[4]),
        },
        year2025: {
          nomActual: parseNum(row[5]),
          crystalForecast: parseNum(row[6]),
          evoForecast: parseNum(row[7]),
        }
      });
    }
  }

  return data;
}

export function getCalculatedData(data: DataRow[], year: Year) {
  return data.map(row => {
    const yearData = year === '2024' ? row.year2024 : row.year2025;
    const deltaEvo = yearData.nomActual - yearData.evoForecast;
    const deltaCrystal = yearData.nomActual - yearData.crystalForecast;
    
    return {
      country: row.country,
      category: row.category,
      nomActual: yearData.nomActual,
      evoForecast: yearData.evoForecast,
      crystalForecast: yearData.crystalForecast,
      deltaEvo,
      deltaCrystal,
      varianceEvo: yearData.evoForecast === 0 ? 0 : (deltaEvo / yearData.evoForecast) * 100,
      varianceCrystal: yearData.crystalForecast === 0 ? 0 : (deltaCrystal / yearData.crystalForecast) * 100,
    };
  });
}
