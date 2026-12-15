from pathlib import Path as P
from html import escape
import json,base64,zipfile,io
from details import D
def b(p):return base64.b64encode(P(p).read_bytes()).decode()
def s(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
pack=P('../v2/commute-ad.zip')
# Keep the embedded download index byte-identical to the published course
# across filesystems. New downloads follow the original entries by name.
published_order = [
    'summary.csv', 'A2-B2.srt', 'A2-B1.srt', 'A1-B2.csv', 'A1-B1.csv',
    'A3-B1.csv', 'A3-B2.csv', 'A1-B2.srt', 'A1-B1.srt', 'review.csv',
    'A3-B1.srt', 'A3-B2.srt', 'A2-B2.csv', 'A2-B1.csv',
]
with zipfile.ZipFile(pack) as archive:
    members = {item.filename.split('/', 1)[1]: archive.read(item)
               for item in archive.infolist() if not item.is_dir()}
specimenFiles = {name: raw.decode('utf-8-sig') for name, raw in members.items()}
outputs = {P(name).name: raw for name, raw in members.items()
           if P(name).parent == P('output')}
ordered = [name for name in published_order if name in outputs]
ordered.extend(sorted(outputs.keys() - set(ordered)))
files = {name: base64.b64encode(outputs[name]).decode('ascii') for name in ordered}
files[pack.name]=b(pack)
files['橙色通勤杯-3秒.mp4']=b('model6-sample.mp4')
motion=P('harness-loop')
loopDocument=(motion/'index.html').read_text().replace(
    '<script src="gsap.min.js"></script>', '<script>'+ (motion/'gsap.min.js').read_text() +'</script>'
)
capability_groups=json.loads(P('capabilities.json').read_text())
poster_sections=json.loads(P('posterSections.json').read_text())
data=dict(openingTimeline=json.loads(P('openingTimeline.json').read_text()),posterSections=poster_sections,capabilityGroups=capability_groups,loopDocument=loopDocument,specimenFiles=specimenFiles,plates=json.loads(P('plates.json').read_text()),D=D,pic='data:image/png;base64,'+b('../../generated_images/exec-94ad5e7c-4a64-4f1a-8adb-08dd34b2de53.png'),icons=[],files=files)
# The supplied conversation and playable build travel with the offline course.
data['skyAssets'] = {
    'chat': 'data:image/png;base64,' + b('sky-post/conversation.png'),
    'cover': 'data:image/jpeg;base64,' + b('sky-post/cover.jpg'),
    'game': P('sky-post/game.html').read_bytes().decode('utf-8'),
}
data['astraStills'] = {
    'city': 'data:image/jpeg;base64,' + b('astra/city.jpg'),
    'aftershock': 'data:image/jpeg;base64,' + b('astra/aftershock.jpg'),
    'garden': 'data:image/webp;base64,' + b('astra/garden.webp'),
}
# Put large optional films after the course runtime, so readers can navigate while they arrive.
films = ['astraCases.receive(' + s(key) + ',' + s(b('astra/' + key + '.mp4')) + ');'
         for key in ('aftershock', 'city')]
# Ship the storyboard once. Reuse the original PNG for both the Skill
# diagram (including its PNG export) and the classroom filmstrip.
plate_data=data.pop('plates')
storyboard=data.pop('pic')
skill_svg=P('plate8.svg').read_text()
assert skill_svg.count(storyboard)==1
plate_data[8]['img']='data:image/svg+xml;base64,'+base64.b64encode(skill_svg.replace(storyboard,'@@storyboard').encode()).decode()
pictures_script='const plates='+s(plate_data)+';\nconst pic='+s(storyboard)+';\n'+P('pictures.js').read_text()
script='const {openingTimeline,skyAssets,astraStills,posterSections,capabilityGroups,D,icons,files,specimenFiles,loopDocument}='+s(data)+';\n'
exercises=json.loads(P('teaching/cases.json').read_text())
exercises['reason']['image']='data:image/png;base64,'+b('teaching/cinema-slip.png')
opening_script='const teachingSets='+s(exercises)+';\n'
opening_script+='const petPhotos='+s({key:'data:image/jpeg;base64,'+b('photos/'+key+'.jpg') for key in ('tabby','shiba')})+';\n'
opening_script+='const modelScores='+s(json.loads(P('modelScores.json').read_text()))+';\n'
opening_script+='\n'.join(P(name+'.js').read_text() for name in ['core','movieNight','evolutionCases','evolutionMap','openingEvolution','lessonPlan','localModels','aiHistory','learningLabs','historyLabs','teachingLab','openingFirst'])
script+='\n'.join(P(p+'.js').read_text() for p in ['sources','media','receipt','lessons','talk','atlas','routes','tt','notes','exhibits','intro','harness6','model6','extensions6','archLab','skillFiles','skillRun','outing','teachingStudio','skillStudio','mcpStudio','mcpTrace','openingClaw','openingConceptMap','openingHistoryMap','openingGuide','foundation','practice','decisions','workshop','fieldDemo','classLinks','astraCases','skyPost','pictureExamples','adRun','ui'])
cover=plate_data[0]
no_script=[]
for section in poster_sections:
    no_script.append('<section><h2>'+escape(section['label'])+'</h2>')
    for panel in section['panels']:
        no_script.append('<h3>'+escape(panel['title'])+'</h3><ul>')
        no_script.extend('<li>'+escape(label)+'</li>' for label in panel['labels'])
        no_script.append('</ul>')
    if section['note']:
        no_script.append('<p>'+escape(section['note'])+'</p>')
    no_script.append('</section>')
shell=P('shell.html').read_text()
shell=shell.replace('@@poster_alt',escape(cover['lead'])).replace('@@poster_text',''.join(no_script))
cover_source='data:image/png;base64,'+b('opening-ai-map.png')
P('site.html').write_text(shell.replace('@@css','\n'.join(P(n+'.css').read_text() for n in ['style','media','receipt','routes','tt','design','intro','opening','harness6','model6','archLab','skillStudio','skillFiles','skillRun','mcpStudio','mcpTrace','openingGuide','openingClawMap','openingHistoryMap','openingEvolution','evolutionMap','practice','aiHistory','teachingLab','localModels','learningLabs','lessonPlan','outing','foundation','workshop','fieldDemo','classLinks','skyPost','astraCases','pictures','pictureExamples','adRun'])).replace('@@cover',cover_source).replace('@@license',P('LICENSE-icons.txt').read_text().replace('--','- -')).replace('@@opening_js',opening_script).replace('@@pictures_js',pictures_script).replace('@@js',script).replace('@@films','</script>\n<script>'.join(films)))
P('combined.js').write_text('\n'.join([opening_script,pictures_script,script,*films]))
