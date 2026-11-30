from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parent.parent
BRAND=ROOT/'design/muzyczna-iskra-v1'
for source,target in [('logo/logo-poziome.svg','logo.svg'),('logo/znak.svg','mark.svg'),('favicon/favicon.svg','favicon.svg'),('icons/sprite.svg','icons.svg'),('youtube/podglad-telefon.svg','channel-banner.svg'),('youtube/profilowe-800.png','channel-avatar.png')]:
    shutil.copyfile(BRAND/source,ROOT/'assets'/target)
print('Active Muzyczna iskra brand assets prepared. Existing hero illustration preserved.')
