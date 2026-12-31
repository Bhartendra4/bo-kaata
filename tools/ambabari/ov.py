import duckdb,sys
c=duckdb.connect();c.execute("INSTALL httpfs;LOAD httpfs;INSTALL spatial;LOAD spatial;SET s3_region='us-west-2';SET threads=16")
R="s3://overturemaps-us-west-2/release/2026-12-16.0/";B="bbox.xmin>75.755 AND bbox.xmax<75.790 AND bbox.ymin>26.928 AND bbox.ymax<26.957"
if sys.argv[1]=='b':
  c.execute(f"COPY (SELECT id,height,num_floors,subtype,class,names.primary n,sources[1].dataset src,sources[1].confidence cf,ST_AsGeoJSON(geometry) g FROM read_parquet('{R}theme=buildings/type=building/part-00395-c078da33-77f7-556b-98af-6aa7c3360500-c000.zstd.parquet',hive_partitioning=1) WHERE {B}) TO 'b.json'")
else:
  c.execute(f"COPY (SELECT id,names.primary n,taxonomy.primary c, basic_category bc,confidence cf,sources[1].dataset src,ST_X(geometry) x,ST_Y(geometry) y FROM read_parquet('{R}theme=places/type=place/*',hive_partitioning=1) WHERE {B}) TO 'p.json'")
