"""Compare English Search Console Queries.csv exports, without uploading data."""
import argparse
import csv

TARGETS = (
    "Sunil Naginbhai Patel", "Sunil Patel Developer", "Sunil Patel GEC Modasa",
    "Sunil Patel Portfolio", "Sunil Patel", "Sunil Developer", "Sunil Software Engineer",
    "Sunil Full Stack Developer", "Sunil AI Developer", "Sunil Competitive Programmer",
    "Sunil Developer India", "Sunil Patel Full Stack Developer", "Sunil Patel AI Developer",
)


def read(path):
    data = {}
    with open(path, encoding="utf-8-sig", newline="") as file:
        rows = csv.DictReader(file)
        if not {"Clicks", "Impressions", "Position"} <= set(rows.fieldnames or []):
            raise SystemExit("Use the English Queries.csv export for a single date range.")
        query = rows.fieldnames[0]
        for row in rows:
            values = [row[k].strip().replace(",", "") for k in ("Clicks", "Impressions", "Position")]
            try:
                data[row[query].strip().casefold()] = int(values[0]), int(values[1]), float(values[2])
            except ValueError:
                raise SystemExit(f"Check the numeric fields in {path} on line {rows.line_num}.")
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("current")
    parser.add_argument("previous", nargs="?")
    args = parser.parse_args()
    current = read(args.current)
    previous = read(args.previous) if args.previous else {}
    print("Query                              Clicks   Views*      CTR  Position   Gain")
    for term in TARGETS:
        key = term.casefold()
        if key not in current:
            print(f"{term:34} unavailable" + (" (previously reported)" if key in previous else ""))
            continue
        clicks, impressions, position = current[key]
        ctr = f"{clicks/impressions:.1%}" if impressions else "-"
        gain = f"{previous[key][2]-position:+.1f}" if key in previous else "-"
        print(f"{term:34} {clicks:6} {impressions:8} {ctr:>8} {position:9.1f} {gain:>6}")
    print("* Views = search impressions. Positive gain means a better average position.")


if __name__ == "__main__":
    main()
