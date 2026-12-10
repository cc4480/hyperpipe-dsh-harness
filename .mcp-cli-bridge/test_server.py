#!/usr/bin/env python3
import importlib.util
import subprocess
import sys
import unittest
from pathlib import Path
from unittest import mock

BRIDGE_DIR4 = Path(__file__).resolve().parent

def _load_server4():
    spec = importlib.util.spec_from_file_location('cli_bridge_server', BRIDGE_DIR4 / 'server.py')
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module

server4 = _load_server4()

class RenderTests4(unittest.TestCase):
    def test_substitutes_value(self):
        out = server4.render('echo {{name}}', {'name': 'hello'}, {'name': {'required': True}})
        self.assertEqual(out, 'echo hello')
    def test_uses_default_when_missing(self):
        out = server4.render('echo {{name}}', {}, {'name': {'default': 'world'}})
        self.assertEqual(out, 'echo world')
    def test_missing_required_raises(self):
        with self.assertRaises(ValueError) as ctx:
            server4.render('echo {{name}}', {}, {'name': {'required': True}})
        self.assertIn('missing required parameter: name', str(ctx.exception))
    def test_optional_missing_param_is_skipped(self):
        out = server4.render('echo {{name}}!', {}, {'name': {}})
        self.assertEqual(out, 'echo {{name}}!')
    def test_non_string_value_raises(self):
        with self.assertRaises(ValueError) as ctx:
            server4.render('echo {{name}}', {'name': 42}, {'name': {}})
        self.assertIn('must be a string', str(ctx.exception))
    def test_enum_membership_enforced(self):
        params = {'mode': {'enum': ['fast', 'slow']}}
        self.assertEqual(server4.render('run {{mode}}', {'mode': 'fast'}, params), 'run fast')
        with self.assertRaises(ValueError) as ctx:
            server4.render('run {{mode}}', {'mode': 'turbo'}, params)
        self.assertIn('must be one of', str(ctx.exception))
    def test_multiple_params_and_repeated_placeholder(self):
        out = server4.render('cp {{a}} {{b}} {{a}}', {'a': 'x', 'b': 'y'}, {'a': {}, 'b': {}})
        self.assertEqual(out, 'cp x y x')
    def test_no_params_returns_template_unchanged(self):
        self.assertEqual(server4.render('plain', {'a': 'x'}, {}), 'plain')

class CallToolTests4(unittest.TestCase):
    def _completed4(self, stdout='', stderr='', returncode=0):
        return subprocess.CompletedProcess(args=[], returncode=returncode, stdout=stdout, stderr=stderr)
    def test_success_returns_stdout_text(self):
        tool = {'command': ['echo', 'hello'], 'params': {}}
        with mock.patch.object(server4.subprocess, 'run', return_value=self._completed4(stdout='hello\n')) as run:
            result = server4.call_tool(tool, {})
        self.assertEqual(result, {'content': [{'type': 'text', 'text': 'hello'}], 'isError': False})
        self.assertEqual(run.call_args.args[0], ['echo', 'hello'])
    def test_falls_back_to_stderr_when_stdout_empty(self):
        tool = {'command': ['echo', 'x'], 'params': {}}
        with mock.patch.object(server4.subprocess, 'run', return_value=self._completed4(stdout='  ', stderr='oops\n')):
            result = server4.call_tool(tool, {})
        self.assertEqual(result['content'][0]['text'], 'oops')
    def test_nonzero_exit_is_error(self):
        tool = {'command': ['false'], 'params': {}}
        with mock.patch.object(server4.subprocess, 'run', return_value=self._completed4(stdout='bad', returncode=2)):
            result = server4.call_tool(tool, {})
        self.assertTrue(result['isError'])
        self.assertEqual(result['content'][0]['text'], 'bad')
    def test_missing_command_is_structured_error(self):
        tool = {'command': ['no-such-binary-xyz'], 'params': {}}
        with mock.patch.object(server4.subprocess, 'run', side_effect=FileNotFoundError('nope')):
            result = server4.call_tool(tool, {})
        self.assertTrue(result['isError'])
        self.assertIn('command not found: no-such-binary-xyz', result['content'][0]['text'])
    def test_timeout_is_structured_error(self):
        tool = {'command': ['sleep', '10'], 'timeoutMs': 2000, 'params': {}}
        with mock.patch.object(server4.subprocess, 'run', side_effect=subprocess.TimeoutExpired(cmd='sleep', timeout=2)):
            result = server4.call_tool(tool, {})
        self.assertTrue(result['isError'])
        self.assertIn('timed out after 2s', result['content'][0]['text'])
    def test_render_applied_and_timeout_wired(self):
        tool = {'command': ['echo', '{{word}}'], 'params': {'word': {'required': True}}}
        with mock.patch.object(server4.subprocess, 'run', return_value=self._completed4(stdout='hi')) as run:
            server4.call_tool(tool, {'word': 'hi'})
        self.assertEqual(run.call_args.args[0], ['echo', 'hi'])
        self.assertEqual(run.call_args.kwargs['timeout'], server4.DEFAULT_TIMEOUT / 1000.0)
        self.assertEqual(run.call_args.kwargs['cwd'], str(server4.ROOT))
    def test_invalid_param_raises_before_running(self):
        tool = {'command': ['echo', '{{word}}'], 'params': {'word': {'required': True}}}
        with mock.patch.object(server4.subprocess, 'run') as run:
            with self.assertRaises(ValueError):
                server4.call_tool(tool, {})
        run.assert_not_called()

class HandleTests4(unittest.TestCase):
    SPEC4 = {'tools': [{'name': 'echo_tool', 'description': 'Echoes text', 'params': {'text': {'description': 'Text to echo', 'required': True}, 'mode': {'enum': ['a', 'b'], 'default': 'a'}}}]}
    def test_initialize(self):
        result = server4.handle({'method': 'initialize'}, self.SPEC4)
        self.assertEqual(result['protocolVersion'], server4.PROTOCOL)
        self.assertEqual(result['serverInfo']['name'], 'cli-bridge')
        self.assertEqual(result['capabilities'], {'tools': {}})
    def test_ping(self):
        self.assertEqual(server4.handle({'method': 'ping'}, self.SPEC4), {})
    def test_tools_list_shape(self):
        result = server4.handle({'method': 'tools/list'}, self.SPEC4)
        self.assertEqual(len(result['tools']), 1)
        tool = result['tools'][0]
        self.assertEqual(tool['name'], 'echo_tool')
        self.assertEqual(tool['inputSchema']['required'], ['text'])
        self.assertEqual(tool['inputSchema']['properties']['text'], {'type': 'string', 'description': 'Text to echo'})
        self.assertEqual(tool['inputSchema']['properties']['mode']['enum'], ['a', 'b'])
        self.assertEqual(tool['inputSchema']['properties']['mode']['default'], 'a')
    def test_tools_call_dispatches(self):
        msg = {'method': 'tools/call', 'params': {'name': 'echo_tool', 'arguments': {'text': 'hi'}}}
        with mock.patch.object(server4, 'call_tool', return_value={'content': [{'type': 'text', 'text': 'hi'}], 'isError': False}) as call_tool:
            result = server4.handle(msg, self.SPEC4)
        self.assertFalse(result['isError'])
        args, _kwargs = call_tool.call_args
        self.assertEqual(args[0]['name'], 'echo_tool')
        self.assertEqual(args[1], {'text': 'hi'})
    def test_unknown_tool_raises(self):
        msg = {'method': 'tools/call', 'params': {'name': 'missing', 'arguments': {}}}
        with self.assertRaises(ValueError) as ctx:
            server4.handle(msg, self.SPEC4)
        self.assertIn('unknown tool: missing', str(ctx.exception))
    def test_unsupported_method_raises(self):
        with self.assertRaises(ValueError) as ctx:
            server4.handle({'method': 'nope'}, self.SPEC4)
        self.assertIn('unsupported method: nope', str(ctx.exception))

if __name__ == '__main__':
    unittest.main()
