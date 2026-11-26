PYTHON ?= python3
PORT ?= 8000
VOICE_DIR := .local-tts/voices
VOICE_NAME := pt_PT-tugão-medium.onnx
VOICE_URL := https://huggingface.co/rhasspy/piper-voices/resolve/6b9cfaa/pt/pt_PT/tug%C3%A3o/medium/pt_PT-tug%C3%A3o-medium.onnx
MANAGE := $(PYTHON) scripts/portal.py

.DEFAULT_GOAL := help
.PHONY: help setup up down restart status logs rebuild check

help:
	@printf '%s\n' 'make setup    Instalar dependências e descarregar a voz' \
		'make up       Iniciar o portal (PORT=8000 por defeito)' \
		'make down     Parar o portal' \
		'make restart  Reiniciar o portal' \
		'make status   Consultar o estado' \
		'make logs     Acompanhar os registos (Ctrl+C para sair)' \
		'make rebuild  Atualizar dependências e reiniciar o portal' \
		'make check    Validar a sintaxe do Python e do JavaScript'

setup: $(VOICE_DIR)/$(VOICE_NAME) $(VOICE_DIR)/$(VOICE_NAME).json
	$(PYTHON) -m pip install --upgrade --target .local-python -r requirements.txt

$(VOICE_DIR)/$(VOICE_NAME):
	curl -fLsS --retry 2 --create-dirs -o "$@.part" "$(VOICE_URL)"
	mv "$@.part" "$@"

$(VOICE_DIR)/$(VOICE_NAME).json:
	curl -fLsS --retry 2 --create-dirs -o "$@.part" "$(VOICE_URL).json"
	mv "$@.part" "$@"

up:
	$(MANAGE) up --port "$(PORT)"

down:
	$(MANAGE) down

restart:
	$(MANAGE) restart --port "$(PORT)"

status:
	$(MANAGE) status

logs:
	@mkdir -p .local-portal
	@touch .local-portal/server.log
	@tail -n 50 -f .local-portal/server.log

rebuild: setup
	$(MANAGE) restart --port "$(PORT)"

check:
	$(PYTHON) -m py_compile server.py scripts/portal.py
	@for file in static/*.js; do node --check "$$file" || exit $$?; done
