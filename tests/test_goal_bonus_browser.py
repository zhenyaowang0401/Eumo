"""Check the actual Focus controls, reward settlement and saved goal receipts."""
import json
import os
from pathlib import Path
import shutil
import subprocess

from playwright.sync_api import expect, sync_playwright

from test_co_study_browser import SAVE, seed


ROOT = Path(__file__).resolve().parents[1]


def start(page, task):
    page.locator('#taskInput').fill(task)
    page.locator('#goalBonusOptIn').check()
    expect(page.locator('#goalBonusRule')).to_be_visible()
    page.locator('#startButton').click()
    expect(page.locator('#timerLabel')).to_have_text('Running')
    expect(page.locator('#goalBonusOptIn')).to_be_disabled()


def stop(page):
    page.locator('#stopButton').click()
    page.locator('#confirmStop').click()
    expect(page.locator('#finishGoalReview')).to_be_visible()


def import_progress(page, saved):
    backup = {'format': 'eumo-progress', 'version': 1, 'storage': {SAVE: saved}}
    with page.expect_navigation(wait_until='load'):
        page.locator('#saveTransferFile').set_input_files({
            'name': 'progress.json', 'mimeType': 'application/json', 'buffer': json.dumps(backup).encode()})
    page.locator('#startupSplash').wait_for(state='hidden')


def fail_write(page, review):
    page.evaluate("""review=>{
     const write=Storage.prototype.setItem;
     Storage.prototype.setItem=function(key,value){
      if(key===STORAGE_KEY&&JSON.parse(value).history[0]?.goalReview===review){
       throw new DOMException('Test storage failure','QuotaExceededError');
      }
      return write.call(this,key,value);
     };
    }""", review)


def run():
    app = subprocess.Popen(['node', 'scripts/dev_server.cjs'], cwd=ROOT,
                           env={**os.environ, 'PORT': '0'}, stdout=subprocess.PIPE, text=True)
    try:
        line = app.stdout.readline().strip()
        assert line.startswith('Eumo: '), line
        origin = line.split('Eumo: ', 1)[1]
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
            context = browser.new_context(viewport={'width': 390, 'height': 844})
            page = context.new_page()
            page.clock.install()
            page.add_init_script(seed('Goal QA', '#b784cf') + ";localStorage.setItem('eumo-tour-v1','seen');")
            page.goto(origin + '/#focus')
            page.locator('#startupSplash').wait_for(state='hidden')
            page.on('dialog', lambda dialog: dialog.accept())
            legacy_backup = page.evaluate('localStorage.getItem(STORAGE_KEY)')

            page.locator('#goalBonusOptIn').check()
            page.set_viewport_size({'width': 390, 'height': 430})
            page.locator('#taskInput').focus()
            assert page.locator('#taskInput').evaluate('input=>input.getBoundingClientRect().bottom<=innerHeight')
            page.locator('#startButton').scroll_into_view_if_needed()
            expect(page.locator('#startButton')).to_be_in_viewport()
            page.set_viewport_size({'width': 390, 'height': 844})
            page.locator('#startButton').click()
            expect(page.locator('#timerLabel')).to_have_text('Ready')
            start(page, 'Review statistics')
            page.clock.fast_forward(300000)
            page.locator('#startButton').click()
            expect(page.locator('#timerLabel')).to_have_text('Paused')
            page.clock.fast_forward(600000)
            page.locator('#startButton').click()
            expect(page.locator('#timerLabel')).to_have_text('Running')
            page.clock.fast_forward(900000)
            stop(page)
            expect(page.locator('#finishStars')).to_have_text('+4 ✦')
            waiting_backup = page.evaluate('localStorage.getItem(STORAGE_KEY)')
            waiting_id = page.evaluate('state.history[0].id')

            page.reload()
            page.locator('#startupSplash').wait_for(state='hidden')
            page.locator('#reviewGoalBonus').click()
            expect(page.locator('#finishGoalTask')).to_have_text('Review statistics')
            page.set_viewport_size({'width': 390, 'height': 430})
            page.locator('#outcomeInput').focus()
            page.locator('#claimButton').scroll_into_view_if_needed()
            expect(page.locator('#claimButton')).to_be_in_viewport()
            page.set_viewport_size({'width': 390, 'height': 844})

            other = context.new_page()
            other.goto(origin + '/#focus')
            other.locator('#startupSplash').wait_for(state='hidden')
            other.locator('#reviewGoalBonus').click()
            page.locator('#confirmGoalBonus').click()
            expect(page.locator('#finishStars')).to_have_text('+6 ✦')
            assert page.evaluate('state.balance') == 106
            other.locator('#confirmGoalBonus').click()
            expect(other.locator('#finishGoalReview')).to_be_hidden()
            assert other.evaluate('JSON.parse(localStorage.getItem(STORAGE_KEY)).balance') == 106
            other.close()
            page.locator('#claimButton').click()
            expect(page.locator('#reviewGoalBonus')).to_be_hidden()

            start(page, 'Write notes')
            page.clock.fast_forward(600000)
            stop(page)
            page.locator('#changeGoalBonus').click()
            expect(page.locator('#finishGoalStatus')).to_have_text('Time rewards saved.')
            expect(page.locator('#finishStars')).to_have_text('+2 ✦')
            assert page.evaluate('state.history[0].goalReview') == 'changed'
            assert page.evaluate('state.balance') == 108
            page.locator('#claimButton').click()

            start(page, 'Read a chapter')
            page.clock.fast_forward(600000)
            stop(page)
            page.locator('#confirmGoalBonus').click()
            expect(page.locator('#finishStars')).to_have_text('+3 ✦')
            assert page.evaluate('state.balance') == 111
            page.locator('#claimButton').click()

            page.locator('#plusTime').click()
            start(page, 'Practice problems')
            page.clock.fast_forward(1800000)
            expect(page.locator('#finishGoalReview')).to_be_visible()
            page.locator('#confirmGoalBonus').click()
            expect(page.locator('#finishStars')).to_have_text('+8 ✦')
            assert page.evaluate('state.balance') == 119
            page.locator('#claimButton').click()

            page.locator('[data-mode="rest"]').click()
            expect(page.locator('#goalBonusChoice')).to_be_hidden()
            page.locator('[data-mode="study"]').click()
            page.locator('#demoButton').click()
            expect(page.locator('#goalBonusChoice')).to_be_hidden()
            page.locator('#demoButton').click()
            expect(page.locator('#goalBonusOptIn')).not_to_be_checked()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

            import_progress(page, legacy_backup)
            assert page.evaluate('state.balance') == 100
            for _ in range(2):
                import_progress(page, waiting_backup)
                expect(page.locator('#reviewGoalBonus')).to_be_hidden()
                assert page.evaluate('id=>state.goalReviewReceipts.includes(id)', waiting_id)
                assert page.evaluate('state.balance') == 104

            start(page, 'Check interrupted save')
            page.clock.fast_forward(600000)
            fail_write(page, 'pending')
            page.locator('#stopButton').click()
            page.locator('#confirmStop').click()
            expect(page.locator('#toast')).to_have_text('Could not save this session.')
            expect(page.locator('#finishDialog')).to_be_hidden()
            assert page.evaluate('state.balance') == 104
            assert page.evaluate('JSON.parse(localStorage.getItem(STORAGE_KEY)).session.goalBonus')
            page.reload()
            page.locator('#startupSplash').wait_for(state='hidden')
            stop(page)
            fail_write(page, 'matched')
            page.locator('#confirmGoalBonus').click()
            expect(page.locator('#finishGoalStatus')).to_have_text('Could not save the goal review.')
            expect(page.locator('#finishStars')).to_have_text('+2 ✦')
            assert page.evaluate('state.balance') == 106
            assert page.evaluate('JSON.parse(localStorage.getItem(STORAGE_KEY)).history[0].goalReview') == 'pending'

            desktop = browser.new_page(viewport={'width': 1280, 'height': 720})
            desktop.add_init_script(seed('Standalone QA', '#b784cf') + ";localStorage.setItem('eumo-tour-v1','seen');")
            desktop.goto(origin + '/dist/Eumo.html#focus')
            desktop.locator('#startupSplash').wait_for(state='hidden')
            desktop.locator('#goalBonusOptIn').check(timeout=5000)
            expect(desktop.locator('#goalBonusRule')).to_be_visible()
            desktop.evaluate("EumoI18n.set('zh')")
            expect(desktop.locator('#goalBonusRule')).to_contain_text('每专注 10 分钟')
            expect(desktop.locator('#goalBonusRule')).to_contain_text('最多 2 星币')
            browser.close()
            print('PASS: goal rewards, reload, duplicate claim and import, legacy saves, save failures, Break and Demo')
    finally:
        app.terminate()
        app.wait(timeout=10)


if __name__ == '__main__':
    run()
