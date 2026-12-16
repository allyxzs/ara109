.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara109 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara109 demo

grafico:
	./bin/ara109 grafico assets/grafico.svg

serve:
	./bin/ara109 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara109 grafico /tmp/ara109-grafico-check.svg
	diff assets/grafico.svg /tmp/ara109-grafico-check.svg
	./bin/ara109 demo > /dev/null
	./bin/ara109 gerar exemplo/cartao.json > /dev/null
	./bin/ara109 especificidade "#menu .item a:hover" > /dev/null

clean:
	rm -rf node_modules dist
